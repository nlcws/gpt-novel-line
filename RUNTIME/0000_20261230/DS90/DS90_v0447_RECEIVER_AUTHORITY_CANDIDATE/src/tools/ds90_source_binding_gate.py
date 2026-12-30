#!/usr/bin/env python3
"""v0416: explicit decisions -> verified SOURCE binding -> existing DS90 queue.

No decision about user adoption, final shelf path, SOURCE role, or tag meaning
is made by this tool. The host must attest real user approval independently;
fixture mode never emits a consumable PASS design-result envelope.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import sys
import tempfile
sys.dont_write_bytecode = True

from ds90_design_pack_intake import inspect, zip_content, IntakeStop
from ds90_pkdb_handoff import (QUEUE, SOURCE_ROLES, Stop, valid_tag,
                               valid_locator, normalize_item, shelf_bytes)

SCHEMA = 'DS90_SOURCE_BINDING_DECISIONS_v001'
REQUEST = 'DS90_SOURCE_RESOLUTION_REQUEST_v001'
RESULT = 'DS90_SOURCE_BINDING_RESULT_v001'

class BindingStop(Exception): pass

def must(cond, code):
    if not cond: raise BindingStop(code)

def read_object(path):
    raw = Path(path).read_bytes()
    must(len(raw) <= 2_000_000, 'DECISION_DOCUMENT_TOO_LARGE')
    try: obj=json.loads(raw.decode('utf-8'))
    except (UnicodeError,json.JSONDecodeError): raise BindingStop('DECISION_DOCUMENT_NOT_JSON')
    must(isinstance(obj,dict),'DECISION_DOCUMENT_INVALID')
    return obj

def atomic_new_dir(target, files):
    must(not target.exists() and target.parent.is_dir() and not target.is_symlink(), 'OUTPUT_DIRECTORY_NOT_FRESH')
    temp=Path(tempfile.mkdtemp(prefix='.ds90-binding-',dir=target.parent))
    try:
        for name, obj in files.items():
            data = obj if isinstance(obj,str) else json.dumps(obj,ensure_ascii=False,indent=2)+'\n'
            (temp/name).write_text(data,encoding='utf-8')
        temp.rename(target)
    finally:
        if temp.exists():shutil.rmtree(temp)

def build_request(archive):
    intake=inspect(archive)
    return {'schema_version':REQUEST,'decision':'HOLD_SOURCE_BINDING',
            'source_archive_name':archive.name,
            'source_archive_sha256':intake['source_archive_sha256'],
            'item_count':intake['item_count'],
            'design_tag_authority':intake['tag_register_file'],
            'approval_reference':None,
            'requires': ['EXPLICIT_DESIGN_ADOPTION','EXPLICIT_SOURCE_MEMBER',
                         'CURRENT_SHELF_LOCATOR','EXACT_SOURCE_SHA256',
                         'EXPLICIT_PKDB_SOURCE_ROLE','HOST_APPROVAL_ATTESTATION'],
            'items':[{'item_id':i['item_id'],'episode_id':i['episode_id'],
                       'search_terms':i['search_terms'],
                       'card_source_member_option':i['card_path_in_archive'],
                       'shared_register_source_member_option':intake['tag_register_file'],
                       'source_member':None,'source_locator':None,
                       'source_sha256':None,'source_role':None,'kind':None,
                       'source_aliases':None} for i in intake['items']],
            'tag_link_queue_emitted':False,'pkdb_mutated':False}

def bridge(archive, decisions, shelf_root, host_approved=False, test_only=False):
    # Never rely on an unattested intermediate JSON intake, recompute from source ZIP.
    intake=inspect(archive)
    files=zip_content(archive)
    must(set(decisions)=={'schema_version','source_archive_sha256','approved_item_ids','approval_receipt','bindings'},'BINDING_DOCUMENT_FIELDS_INVALID')
    must(decisions.get('schema_version')==SCHEMA,'BINDING_SCHEMA_INVALID')
    must(decisions.get('source_archive_sha256')==intake['source_archive_sha256'],
         'SOURCE_ARCHIVE_SHA_MISMATCH')
    expected={i['item_id']:i for i in intake['items']}
    ids=set(expected)
    must(decisions.get('approved_item_ids') is not None and isinstance(decisions['approved_item_ids'],list),
         'APPROVED_ITEM_COVERAGE_INVALID')
    approved=decisions['approved_item_ids']
    must(len(approved)==len(set(approved)) and set(approved)==ids,'APPROVED_ITEM_COVERAGE_MISMATCH')
    receipt=decisions.get('approval_receipt')
    must(isinstance(receipt,dict) and set(receipt)=={'status','basis','scope','reference'} and receipt.get('status')=='APPROVED' and
         receipt.get('basis')=='USER_EXPLICIT' and
         receipt.get('scope')=='DESIGN_ADOPTION_AND_TRANSFER_PREPARATION' and
         valid_tag(receipt.get('reference')),
         'USER_ADOPTION_RECEIPT_MISSING_OR_INVALID')
    must(host_approved or test_only, 'TRUSTED_HOST_APPROVAL_ATTESTATION_REQUIRED')
    must(not(host_approved and test_only),'TEST_ONLY_CANNOT_BE_PRODUCTION')
    bindings=decisions.get('bindings')
    must(isinstance(bindings,list) and len(bindings)==len(ids),'SOURCE_BINDING_COUNT_MISMATCH')
    seen=set();queue=[];bindings_report=[]
    for entry in bindings:
        must(isinstance(entry,dict) and set(entry)=={'item_id','source_member','source_locator','source_sha256','source_role','kind','source_aliases'},'SOURCE_BINDING_ENTRY_INVALID')
        iid=entry.get('item_id')
        must(iid in expected and iid not in seen,'SOURCE_BINDING_ITEM_UNKNOWN_OR_DUPLICATE')
        seen.add(iid)
        item=expected[iid]
        member=entry.get('source_member')
        must(member in {item['card_path_in_archive'],intake['tag_register_file']},
             'SOURCE_MEMBER_NOT_EXPLICITLY_SUPPORTED:'+iid)
        must(member in files,'SOURCE_MEMBER_MISSING:'+iid)
        loc=entry.get('source_locator')
        must(valid_locator(loc),'SOURCE_LOCATOR_INVALID:'+iid)
        role=entry.get('source_role')
        must(role in SOURCE_ROLES,'SOURCE_ROLE_MISSING_OR_INVALID:'+iid)
        declared_sha=entry.get('source_sha256')
        must(isinstance(declared_sha,str) and len(declared_sha)==64 and all(c in '0123456789abcdef' for c in declared_sha),
             'SOURCE_SHA_MISSING_OR_INVALID:'+iid)
        expected_sha=hashlib.sha256(files[member]).hexdigest()
        must(declared_sha==expected_sha,'SOURCE_ARCHIVE_MEMBER_HASH_MISMATCH:'+iid)
        actual_sha=hashlib.sha256(shelf_bytes(shelf_root,loc)).hexdigest()
        must(declared_sha==actual_sha,'SHELF_SOURCE_HASH_MISMATCH:'+iid)
        kind=entry.get('kind')
        must(kind in {'registrations','modifications'},'DESIGN_ITEM_KIND_NOT_DECLARED:'+iid)
        aliases=entry.get('source_aliases')
        must(isinstance(aliases,list) and all(valid_tag(x) for x in aliases) and
             len(aliases)==len(set(aliases)),'SOURCE_ALIASES_INVALID:'+iid)
        qitem=normalize_item({'item_id':iid, 'search_terms':item['search_terms'],
            'source_locator':loc,'source_sha256':declared_sha,'state':'PENDING_COMMIT',
            'record_status':'NOT_COMMITTED','source_role':role,'kind':kind,
            'source_aliases':aliases})
        queue.append(qitem)
        bindings_report.append({'item_id':iid,'episode_id':item['episode_id'],
            'archive_member':member,'final_shelf_locator':loc,'sha256':actual_sha,
            'source_role':role,'tag_inheritance_preserved':True})
    must(seen==ids,'SOURCE_BINDING_ITEM_COVERAGE_MISMATCH')
    queue.sort(key=lambda x:x['item_id'])
    bindings_report.sort(key=lambda x:x['item_id'])
    return {'schema_version':RESULT,
            'decision':'PASS_BINDING_TEST_ONLY' if test_only else 'PASS',
            'design_result': {'decision':'TEST_ONLY_PASS' if test_only else 'PASS',
                              'tagLinkQueue':{'schema_version':QUEUE,'state':'UNCOMMITTED','items':queue}},
            'source_archive_sha256':intake['source_archive_sha256'],
            'source_selection':'EXPLICIT_DECISIONS_ONLY',
            'approval_provenance':'TEST_FIXTURE_NOT_REAL_AUTHORITY' if test_only else 'HOST_ATTESTED_EXTERNAL_APPROVAL',
            'approval_reference':receipt['reference'],
            'approval_authenticity_independently_verified_by_script':False,
            'item_count':len(queue),'tag_total':sum(len(x['search_terms']) for x in queue),
            'bindings':bindings_report,'expected_item_ids':sorted(ids),
            'pkdb_mutated':False,'pkdb_commit_request_emitted':False}

def main():
    ap=argparse.ArgumentParser()
    sub=ap.add_subparsers(dest='action',required=True)
    rq=sub.add_parser('request')
    rq.add_argument('--archive',type=Path,required=True)
    rq.add_argument('--out-dir',type=Path,required=True)
    br=sub.add_parser('bridge')
    br.add_argument('--archive',type=Path,required=True)
    br.add_argument('--decisions',type=Path,required=True)
    br.add_argument('--shelf-root',type=Path,required=True)
    br.add_argument('--out-dir',type=Path,required=True)
    gate=br.add_mutually_exclusive_group(required=False)
    gate.add_argument('--host-verified-approval',action='store_true')
    gate.add_argument('--test-only',action='store_true')
    args=ap.parse_args()
    try:
        if args.action=='request':
            req=build_request(args.archive)
            atomic_new_dir(args.out_dir,{
                'DESIGN_SOURCE_RESOLUTION_REQUEST.json':req,
                'README.md':'# DS90 v0416 unresolved SOURCE bindings\n\nHOLD: no user adoption, final shelf locator or SOURCE role was inferred. No queue or DB change.\n'})
            summary={'decision':req['decision'],'items':req['item_count'],'queue_emitted':False}
        else:
            out=bridge(args.archive,read_object(args.decisions),args.shelf_root,
                       args.host_verified_approval,args.test_only)
            # In fixture mode, NEVER persist even a TEST_ONLY tagged queue: callers
            # might strip the wrapper and pass the queue alone to v0414.
            files={'SOURCE_BINDING_AUDIT.json':{k:v for k,v in out.items() if k!='design_result'},
                   'EXPECTED_ITEM_IDS.json':out['expected_item_ids'],
                   'README.md':('# TEST ONLY: no user approval, NO queue file, NOT transfer eligible.\n'
                                if args.test_only else '# Host-attested authorization; verify user approval and use v0414 handoff separately.\n')}
            if not args.test_only:
                files['DESIGN_RESULT.json']=out['design_result']
            atomic_new_dir(args.out_dir,files)
            summary={'decision':out['decision'],'items':out['item_count'],
                     'tags':out['tag_total'],'db_mutated':False,
                     'production_queue':not args.test_only}
        print(json.dumps(summary,ensure_ascii=False));return 0
    except (BindingStop,IntakeStop,Stop,ValueError,OSError,KeyError,TypeError) as exc:
        print(json.dumps({'decision':'STOP','reason':str(exc),'db_mutated':False},ensure_ascii=False),file=sys.stderr)
        return 2

if __name__=='__main__': raise SystemExit(main())
