#!/usr/bin/env python3
"""v0419 pending SOURCE binding for independent design node/use records.

Only an explicitly authorized, current shelf SHA-verified source can become an
UNCOMMITTED tagLinkQueue. No DB COMMIT and no test-mode queue artifact.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import sys
from ds90_design_pack_intake import inspect, zip_content, IntakeStop
from ds90_pkdb_handoff import SOURCE_ROLES, QUEUE, Stop, valid_tag, valid_locator, normalize_item, shelf_bytes
from ds90_source_binding_gate import atomic_new_dir, read_object

SCHEMA='DS90_USAGE_BINDING_DECISIONS_v001'
class UsageBindingStop(Exception):pass

def must(v,reason):
    if not v:raise UsageBindingStop(reason)

def units_for(archive):
    intake=inspect(archive)
    usage=intake.get('design_usage_index')
    must(usage is not None,'USAGE_INDEX_MISSING')
    must(usage['materialization_state']=='VERIFIED_IN_PACK',
         'USAGE_SOURCES_NOT_MATERIALIZED')
    return intake, {u['item_id']:u for u in usage['search_units']}

def request(archive):
    intake, units=units_for(archive)
    return {'schema_version':'DS90_USAGE_SOURCE_REQUEST_v001',
        'decision':'HOLD_EXPLICIT_BINDINGS',
        'source_archive_sha256':intake['source_archive_sha256'],
        'unit_count':len(units),'requires':['DESIGN_ADOPTION','SOURCE_LOCATOR','SOURCE_ROLE','SHELF_SOURCE_SHA','HOST_APPROVAL'],
        'units':[{'item_id':x['item_id'],'kind':x['kind'],'search_terms':x['search_terms'],
                  'source_member':x['source_member'],'source_sha256':x['source_sha256'],
                  'source_locator':None,'source_role':None} for x in units.values()],
        'queue_emitted':False,'db_mutated':False}

def bridge(archive,decisions,shelf_root,*,host_approved=False,test_only=False):
    intake,units=units_for(archive)
    must(isinstance(decisions,dict) and set(decisions)=={'schema_version','source_archive_sha256',
        'approved_item_ids','approval_receipt','bindings'},'DECISION_FIELDS_INVALID')
    must(decisions['schema_version']==SCHEMA,'DECISION_SCHEMA_INVALID')
    must(decisions['source_archive_sha256']==intake['source_archive_sha256'],'ARCHIVE_SHA_MISMATCH')
    must(host_approved!=test_only,'EXACTLY_ONE_APPROVAL_MODE_REQUIRED')
    ids=decisions['approved_item_ids']
    must(isinstance(ids,list) and len(ids)==len(units) and len(set(ids))==len(ids) and set(ids)==set(units),
         'APPROVAL_COVERAGE_INVALID')
    receipt=decisions['approval_receipt']
    must(isinstance(receipt,dict) and set(receipt)=={'status','basis','scope','reference'} and
         receipt['status']=='APPROVED' and receipt['basis']=='USER_EXPLICIT' and
         receipt['scope']=='DESIGN_ADOPTION_AND_TRANSFER_PREPARATION' and
         valid_tag(receipt['reference']),'EXPLICIT_APPROVAL_RECEIPT_INVALID')
    binds=decisions['bindings']
    must(isinstance(binds,list) and len(binds)==len(units),'BINDING_COVERAGE_INVALID')
    seen=set();locs=set();queue=[]
    for x in binds:
        must(isinstance(x,dict) and set(x)=={'item_id','source_member','source_locator',
              'source_sha256','source_role','kind','source_aliases'},'BINDING_FIELDS_INVALID')
        rid=x['item_id']
        must(rid in units and rid not in seen,'BINDING_ID_INVALID')
        seen.add(rid);unit=units[rid]
        must(x['source_member']==unit['source_member'] and x['source_sha256']==unit['source_sha256'],
             'BINDING_SOURCE_NOT_CANDIDATE:'+rid)
        loc=x['source_locator']
        must(valid_locator(loc) and loc not in locs,'BINDING_LOCATOR_INVALID_OR_SHARED:'+rid)
        locs.add(loc)
        must(x['source_role'] in SOURCE_ROLES,'BINDING_ROLE_INVALID:'+rid)
        must(x['kind'] in {'registrations','modifications'},'BINDING_KIND_INVALID:'+rid)
        aliases=x['source_aliases']
        must(isinstance(aliases,list) and all(valid_tag(a) for a in aliases) and len(set(aliases))==len(aliases),
             'BINDING_ALIASES_INVALID:'+rid)
        sha=hashlib.sha256(shelf_bytes(shelf_root,loc)).hexdigest()
        must(sha==unit['source_sha256'],'SHELF_SOURCE_SHA_MISMATCH:'+rid)
        queue.append(normalize_item({'item_id':rid,'search_terms':unit['search_terms'],
          'source_locator':loc,'source_sha256':sha,'source_role':x['source_role'],
          'source_aliases':aliases,'kind':x['kind'],'state':'PENDING_COMMIT',
          'record_status':'NOT_COMMITTED'}))
    must(seen==set(units),'BINDING_COVERAGE_MISMATCH')
    return {'decision':'PASS_BINDING_TEST_ONLY' if test_only else 'PASS',
       'unit_count':len(queue),'unique_source_count':len(locs),
       'source_archive_sha256':intake['source_archive_sha256'],
       'db_mutated':False,'queue_emitted_in_test':False,
       'result':{'decision':'TEST_ONLY_PASS' if test_only else 'PASS',
           'tagLinkQueue':{'schema_version':QUEUE,'state':'UNCOMMITTED','items':sorted(queue,key=lambda i:i['item_id'])}}}

def main():
    p=argparse.ArgumentParser();s=p.add_subparsers(dest='mode',required=True)
    req=s.add_parser('request');req.add_argument('--archive',type=Path,required=True);req.add_argument('--out-dir',type=Path,required=True)
    bind=s.add_parser('bridge')
    for name in ('archive','decisions','shelf-root','out-dir'):bind.add_argument('--'+name,type=Path,required=True)
    modes=bind.add_mutually_exclusive_group();modes.add_argument('--test-only',action='store_true');modes.add_argument('--host-verified-approval',action='store_true')
    a=p.parse_args()
    try:
        if a.mode=='request':
            r=request(a.archive)
            atomic_new_dir(a.out_dir,{'DESIGN_USAGE_SOURCE_REQUEST.json':r,
              'README.md':'# Design usage candidate. Explicit adoption/SOURCE decision required. No DB mutation.\n'})
            output={'decision':r['decision'],'units':r['unit_count'],'queue_emitted':False}
        else:
            r=bridge(a.archive,read_object(a.decisions),a.shelf_root,
                  host_approved=a.host_verified_approval,test_only=a.test_only)
            files={'BINDING_AUDIT.json':{k:v for k,v in r.items() if k!='result'},
                   'README.md':'# Test-only: NO QUEUE FILE\n' if a.test_only else '# Host-attested approved queue, NOT COMMITTED\n'}
            if not a.test_only:files['DESIGN_RESULT.json']=r['result']
            atomic_new_dir(a.out_dir,files)
            output={'decision':r['decision'],'units':r['unit_count'],'queue_emitted':not a.test_only}
        print(json.dumps(output,ensure_ascii=False));return 0
    except (UsageBindingStop,IntakeStop,Stop,OSError,ValueError,TypeError,KeyError) as e:
        print(json.dumps({'decision':'STOP','reason':str(e),'db_mutated':False},ensure_ascii=False),file=sys.stderr);return 2
if __name__=='__main__':raise SystemExit(main())
