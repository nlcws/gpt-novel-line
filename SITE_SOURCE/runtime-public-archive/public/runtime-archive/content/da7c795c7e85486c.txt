#!/usr/bin/env python3
"""Read-only, pre-DB exact AND/reverse preview for v0419 design usage.

PKDB_CORE_v012 remains the production backend after authorized SOURCE registration.
This script never edits a mounted DB or manufactures adoption.
"""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import sys
from ds90_design_pack_intake import inspect, IntakeStop

class QueryStop(Exception): pass

def query(archive, *, tags=None, item_id=None, limit=5000):
    if not 1<=limit<=5000:raise QueryStop('LIMIT_INVALID')
    if (tags is None)==(item_id is None):raise QueryStop('EXACTLY_ONE_QUERY_MODE_REQUIRED')
    verified=inspect(Path(archive))
    usages=verified.get('design_usage_index')
    if usages is None:raise QueryStop('USAGE_INDEX_MISSING')
    rows=usages['search_units']
    if tags is not None:
        if not isinstance(tags,list) or not 1<=len(tags)<=32 or any(not isinstance(t,str) or not t.strip() for t in tags):
            raise QueryStop('TAGS_INVALID')
        wanted=set(tags)
        matches=[r for r in rows if wanted.issubset(r['search_terms'])]
        mode='AND_SEARCH'
    else:
        if not isinstance(item_id,str) or not item_id.strip():raise QueryStop('REVERSE_ID_INVALID')
        matches=[r for r in rows if r['item_id']==item_id]
        mode='REVERSE_BY_ITEM_ID'
    if len(matches)>limit:raise QueryStop('RESULT_LIMIT_EXCEEDED')
    return {'decision':'DELIVERED_CANDIDATE_INDEX_ONLY','mode':mode,
            'searched_tags':tags, 'reverse_item_id':item_id,
            'source_archive_sha256':verified['source_archive_sha256'],
            'source_materialization':usages['materialization_state'],
            'match_count':len(matches),'matches':matches,
            'project_canon_verified':False,'pkdb_registered':False,
            'db_mutated':False,'control_shelf_mutated':False}

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--archive',type=Path,required=True)
    x=ap.add_mutually_exclusive_group(required=True)
    x.add_argument('--tags',nargs='+')
    x.add_argument('--item-id')
    ap.add_argument('--limit',type=int,default=5000)
    args=ap.parse_args()
    try:print(json.dumps(query(args.archive,tags=args.tags,item_id=args.item_id,limit=args.limit),ensure_ascii=False,indent=2));return 0
    except (QueryStop,IntakeStop,OSError,ValueError) as e:
        print(json.dumps({'decision':'STOP','reason':str(e),'db_mutated':False},ensure_ascii=False),file=sys.stderr);return 2
if __name__=='__main__':raise SystemExit(main())
