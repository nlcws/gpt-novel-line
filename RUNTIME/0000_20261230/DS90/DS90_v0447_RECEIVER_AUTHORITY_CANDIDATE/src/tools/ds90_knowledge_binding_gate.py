#!/usr/bin/env python3
"""v0418: design knowledge SOURCE binding, independent of cards and plot.

Only externally approved, hash-verified per-node SOURCE locators can yield a
pending queue. Synthetic tests never emit a queue file.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys

from ds90_design_pack_intake import inspect, zip_content, IntakeStop
from ds90_pkdb_handoff import SOURCE_ROLES, QUEUE, Stop, valid_tag, valid_locator, normalize_item, shelf_bytes
from ds90_source_binding_gate import atomic_new_dir, read_object

SCHEMA='DS90_KNOWLEDGE_BINDING_DECISIONS_v001'

class KnowledgeStop(Exception):pass

def must(ok,msg):
    if not ok:raise KnowledgeStop(msg)

def nodes_for(archive):
    intake=inspect(archive)
    knowledge=intake.get('design_knowledge_index')
    must(knowledge is not None,'KNOWLEDGE_INDEX_MISSING')
    must(intake.get('design_usage_index') is None, 'USAGE_INDEX_REQUIRES_V0419_USAGE_GATE')
    return intake, knowledge, {n['item_id']:n for n in knowledge['nodes']}

def request(archive):
    intake, k, nodes=nodes_for(archive)
    return {'schema_version':'DS90_KNOWLEDGE_SOURCE_REQUEST_v001',
            'decision':'HOLD_SOURCE_BINDING',
            'source_archive_sha256':intake['source_archive_sha256'],
            'design_knowledge_authority':k['tag_authority'],
            'node_count':len(nodes),'tag_total':k['tag_total'],
            'not_established':k['unestablished_scopes'],
            'requires':['EXPLICIT_ADOPTION','EXACT_NODE_ARTIFACT','CURRENT_SHELF_LOCATOR',
                        'SHA256','SOURCE_ROLE','HOST_APPROVAL_ATTESTATION'],
            'nodes':[{'item_id':nid,'scope':n['scope'],'search_terms':n['search_terms'],
                      'source_member':n['source_member'],'source_sha256':n['source_sha256'],
                      'source_locator':None,'source_role':None} for nid,n in sorted(nodes.items())],
            'queue_emitted':False,'db_mutated':False}

def bridge(archive, decisions, shelf_root, *, host_approved=False, test_only=False):
    intake,k,nodes=nodes_for(archive)
    must(set(decisions)=={'schema_version','source_archive_sha256','approved_node_ids','approval_receipt','bindings'},'DECISION_FIELDS_INVALID')
    must(decisions.get('schema_version')==SCHEMA,'DECISION_SCHEMA_INVALID')
    must(decisions.get('source_archive_sha256')==intake['source_archive_sha256'],'ARCHIVE_SHA_MISMATCH')
    ids=set(nodes)
    approved=decisions.get('approved_node_ids')
    must(isinstance(approved,list) and len(set(approved))==len(approved) and set(approved)==ids,
         'APPROVAL_NODE_COVERAGE_INVALID')
    receipt=decisions.get('approval_receipt')
    must(isinstance(receipt,dict) and set(receipt)=={'status','basis','scope','reference'} and
         receipt.get('status')=='APPROVED' and receipt.get('basis')=='USER_EXPLICIT' and
         receipt.get('scope')=='DESIGN_ADOPTION_AND_TRANSFER_PREPARATION' and
         valid_tag(receipt.get('reference')),'EXPLICIT_ADOPTION_RECEIPT_INVALID')
    must((host_approved != test_only),'EXACTLY_ONE_APPROVAL_MODE_REQUIRED')
    bindings=decisions.get('bindings')
    must(isinstance(bindings,list) and len(bindings)==len(ids),'BINDING_COVERAGE_INVALID')
    seen=set();locs=set();queue=[]
    for row in bindings:
        must(isinstance(row,dict) and set(row)=={'item_id','source_member','source_locator','source_sha256','source_role','kind','source_aliases'},'BINDING_FIELDS_INVALID')
        nid=row.get('item_id')
        must(nid in ids and nid not in seen,'BINDING_NODE_UNKNOWN_OR_DUPLICATE')
        seen.add(nid)
        n=nodes[nid]
        must(row.get('source_member')==n['source_member'],'BINDING_NODE_SOURCE_MEMBER_MISMATCH:'+nid)
        must(row.get('source_sha256')==n['source_sha256'],'BINDING_NODE_SOURCE_SHA_MISMATCH:'+nid)
        loc=row.get('source_locator')
        must(valid_locator(loc) and loc not in locs,'BINDING_LOCATOR_INVALID_OR_SHARED:'+nid)
        locs.add(loc)
        must(row.get('source_role') in SOURCE_ROLES,'BINDING_SOURCE_ROLE_INVALID:'+nid)
        must(row.get('kind') in {'registrations','modifications'},'BINDING_KIND_INVALID:'+nid)
        aliases=row.get('source_aliases')
        must(isinstance(aliases,list) and all(valid_tag(x) for x in aliases) and len(set(aliases))==len(aliases),'BINDING_ALIASES_INVALID:'+nid)
        actual=hashlib.sha256(shelf_bytes(shelf_root,loc)).hexdigest()
        must(actual==n['source_sha256'],'SHELF_NODE_SOURCE_SHA_MISMATCH:'+nid)
        queue.append(normalize_item({'item_id':nid,'search_terms':n['search_terms'],
                    'source_locator':loc,'source_sha256':actual,'source_role':row['source_role'],
                    'kind':row['kind'],'source_aliases':aliases,'state':'PENDING_COMMIT',
                    'record_status':'NOT_COMMITTED'}))
    must(seen==ids,'BINDING_COVERAGE_MISMATCH')
    return {'decision':'PASS_BINDING_TEST_ONLY' if test_only else 'PASS',
            'node_count':len(queue),'tag_total':k['tag_total'],
            'distinct_source_locators':len(locs),
            'pkdb_mutated':False,'db_mutated':False,'db_commit_request_emitted':False,
            'result':{'decision':'TEST_ONLY_PASS' if test_only else 'PASS',
                     'tagLinkQueue':{'schema_version':QUEUE,'state':'UNCOMMITTED',
                                     'items':sorted(queue,key=lambda x:x['item_id'])}}}

def main():
    ap=argparse.ArgumentParser()
    sub=ap.add_subparsers(dest='action',required=True)
    q=sub.add_parser('request')
    q.add_argument('--archive',type=Path,required=True);q.add_argument('--out-dir',type=Path,required=True)
    b=sub.add_parser('bridge')
    for p in ['archive','decisions','shelf-root','out-dir']:
        b.add_argument('--'+p,type=Path,required=True)
    mode=b.add_mutually_exclusive_group()
    mode.add_argument('--test-only',action='store_true')
    mode.add_argument('--host-verified-approval',action='store_true')
    a=ap.parse_args()
    try:
        if a.action=='request':
            res=request(a.archive)
            atomic_new_dir(a.out_dir,{'DESIGN_KNOWLEDGE_SOURCE_REQUEST.json':res,
                'README.md':'# HOLD: per-node SOURCE, role and adoption undecided. No PKDB mutation.\n'})
            summary={'decision':res['decision'],'nodes':res['node_count']}
        else:
            res=bridge(a.archive,read_object(a.decisions),a.shelf_root,
                       host_approved=a.host_verified_approval,test_only=a.test_only)
            files={'KNOWLEDGE_BINDING_AUDIT.json':{k:v for k,v in res.items() if k!='result'},
                   'README.md':('# TEST ONLY: no queue file\n' if a.test_only else '# Authorized external SOURCE bindings; still uncommitted\n')}
            if not a.test_only:files['DESIGN_RESULT.json']=res['result']
            atomic_new_dir(a.out_dir,files)
            summary={'decision':res['decision'],'nodes':res['node_count'],'db_mutated':False}
        print(json.dumps(summary,ensure_ascii=False));return 0
    except (IntakeStop,KnowledgeStop,Stop,ValueError,KeyError,TypeError,OSError) as e:
        print(json.dumps({'decision':'STOP','reason':str(e),'db_mutated':False},ensure_ascii=False),file=sys.stderr)
        return 2

if __name__=='__main__':raise SystemExit(main())
