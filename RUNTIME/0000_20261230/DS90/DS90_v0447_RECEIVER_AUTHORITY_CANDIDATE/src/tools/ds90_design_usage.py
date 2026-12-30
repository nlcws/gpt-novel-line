"""v0419: DESIGN-time state and per-episode usage indexing (candidate, read-only).

One design node is not one episode usage. These are different searchable SOURCE
units. A character appearing in one episode and absent in another MUST NOT be
flattened into one record's tag union: that produces false positive AND hits.

No text extraction-as-design, no automatic canon/approval, no PKDB COMMIT, no C edits.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import PurePosixPath

INDEX_NAME = '07_DESIGN_USAGE_INDEX.json'
SCHEMA = 'DS90_DESIGN_USAGE_INDEX_v001'
RECORD_SCHEMA = 'DS90_DESIGN_USAGE_RECORD_v001'
NODE_STATES = {'CANDIDATE', 'HOLD'}  # candidate pack: never auto-promote to canon
USE_STATES = {'PLANNED', 'HOLD'}
RELATIONS = {
    'APPEARS', 'ABSENT', 'REFERENCED', 'SETTING', 'OBJECT', 'ROLE', 'TIMELINE',
    'UNRESOLVED', 'RULE', 'EVENT', 'CAUSE', 'DEPENDS_ON', 'MEMBERSHIP',
    'LOCATION', 'CLIMATE', 'WORLD', 'PART', 'CHAPTER', 'ACT', 'SCENE',
    'DISCLOSED', 'OFF_PAGE_CAUSAL'
}
RECORD_DIR = '07_DESIGN_USAGE_RECORDS'
MAX_RECORDS = 5000


def canonical(obj):
    return (json.dumps(obj, ensure_ascii=False, sort_keys=True,
                       separators=(',', ':'))+'\n').encode('utf-8')


def unique_terms(values):
    return list(dict.fromkeys(values))


def _evidence(proof, files, safe_name, stop, code):
    if not isinstance(proof, dict) or set(proof) != {'path','quote'}:
        stop('USAGE_EVIDENCE_INVALID:'+code)
    path, quote = proof.get('path'), proof.get('quote')
    if (not safe_name(path) or path not in files or
        path.startswith(('06_DESIGN_','07_DESIGN_')) or
        not path.endswith(('.md','.txt')) or
        not isinstance(quote,str) or len(quote.strip())<8):
        stop('USAGE_EVIDENCE_PATH_INVALID:'+code)
    try: text=files[path].decode('utf-8-sig')
    except UnicodeError: stop('USAGE_EVIDENCE_ENCODING_INVALID:'+code)
    if quote not in text:
        stop('USAGE_EVIDENCE_NOT_FOUND:'+code)


def _source_path(item_id, valid_tag, stop):
    if (not valid_tag(item_id) or '/' in item_id or '\\' in item_id or
        item_id.startswith('.') or '..' in item_id or ':' in item_id):
        stop('USAGE_RECORD_ID_PATH_INVALID:'+str(item_id))
    return f'{RECORD_DIR}/{item_id}.json'


def _record(kind, rid, data, tags):
    return {'schema_version':RECORD_SCHEMA,
            'record_kind':kind, 'record_id':rid,
            'data':data, 'search_terms':tags,
            'canon_status':'NOT_PROMOTED', 'db_state':'UNCOMMITTED'}


def verify_design_usage(files, knowledge, episodes, valid_tag, safe_name, stop):
    """Return mechanically proven candidate records; None for legacy packages.

    Fully materialized v005 packages include one verified SOURCE artifact per
    record. Pre-materialization v004 is accepted only as a search preview.
    """
    if INDEX_NAME not in files:
        return None
    if knowledge is None:
        stop('USAGE_REQUIRES_KNOWLEDGE_INDEX')
    try: obj=json.loads(files[INDEX_NAME].decode('utf-8-sig'))
    except (UnicodeError, ValueError): stop('USAGE_INDEX_JSON_INVALID')
    if (not isinstance(obj,dict) or obj.get('schema_version')!=SCHEMA or
        obj.get('status')!='TMP_CANDIDATE_NOT_ADOPTED'):
        stop('USAGE_INDEX_SCHEMA_OR_STATE_INVALID')
    if not isinstance(obj.get('node_statuses'),list) or not isinstance(obj.get('assignments'),list):
        stop('USAGE_INDEX_LISTS_INVALID')
    nodes={n['item_id']:n for n in knowledge['nodes']}
    eps=set(episodes)
    status_list=obj['node_statuses']; assignments=obj['assignments']
    if len(status_list)!=len(nodes) or len(assignments)>MAX_RECORDS-len(nodes):
        stop('USAGE_STATE_COVERAGE_INVALID')
    status_map={}; source_records=[]
    for row in status_list:
        if not isinstance(row,dict) or set(row) != {'node_id','design_state','identity_terms','evidence'}:
            stop('USAGE_STATE_FIELDS_INVALID')
        nid=row['node_id']
        if nid not in nodes or nid in status_map:
            stop('USAGE_STATE_NODE_UNKNOWN_OR_DUPLICATE:'+str(nid))
        if row['design_state'] not in NODE_STATES:
            stop('USAGE_PREMATURE_CANON_STATE:'+nid)
        ident=row['identity_terms']
        if (not isinstance(ident,list) or not all(valid_tag(x) for x in ident) or
            len(ident)!=len(set(ident)) or not set(ident).issubset(nodes[nid]['search_terms'])):
            stop('USAGE_IDENTITY_TERMS_NOT_PROVEN:'+nid)
        _evidence(row['evidence'],files,safe_name,stop,nid)
        status_map[nid]=row
        # Main design node and design state remain one *logical* lookup unit.
        # The v0418 06 source is still the provenance, this is its candidate
        # search projection with the state joined only for the SAME node.
        tags=unique_terms(nodes[nid]['search_terms']+[
            '記録種別:設計事項','設計事項:'+nid,'設計状態:'+row['design_state']])
        data={**row,'scope':nodes[nid]['scope'], 'name':nodes[nid]['name'],
              'source_node_member':nodes[nid]['source_member'],
              'source_node_sha256':nodes[nid]['source_sha256']}
        source_records.append(_record('DESIGN_NODE',nid,data,tags))
    if set(status_map)!=set(nodes):
        stop('USAGE_STATE_COVERAGE_MISMATCH')
    assignment_ids=set(); pairs=set()
    for a in assignments:
        if not isinstance(a,dict) or set(a) != {'assignment_id','node_id','episode_id','relation','use_state','evidence'}:
            stop('USAGE_ASSIGNMENT_FIELDS_INVALID')
        aid,nid,eid=a['assignment_id'],a['node_id'],a['episode_id']
        if (not valid_tag(aid) or aid in assignment_ids or aid in nodes or
            nid not in nodes or eid not in eps):
            stop('USAGE_ASSIGNMENT_UNKNOWN_OR_DUPLICATE:'+str(aid))
        assignment_ids.add(aid)
        if a['relation'] not in RELATIONS or a['use_state'] not in USE_STATES:
            stop('USAGE_ASSIGNMENT_PREMATURE_OR_UNKNOWN_STATE:'+aid)
        if status_map[nid]['design_state']=='HOLD' and a['use_state']!='HOLD':
            stop('USAGE_HOLD_NODE_CANNOT_BE_PLANNED:'+aid)
        signature=(nid,eid,a['relation'])
        if signature in pairs:
            stop('USAGE_DUPLICATE_RELATION:'+aid)
        pairs.add(signature)
        # Avoid contradictory assertions on the same item in the same episode.
        if a['relation'] in {'APPEARS','ABSENT'} and (nid,eid,'ABSENT' if a['relation']=='APPEARS' else 'APPEARS') in pairs:
            stop('USAGE_APPEARS_ABSENT_CONFLICT:'+aid)
        _evidence(a['evidence'],files,safe_name,stop,aid)
        state=status_map[nid]
        tags=unique_terms(['記録種別:話別使用','設計事項:'+nid,'使用記録:'+aid,
             '話:'+eid,'使用関係:'+a['relation'],
             '使用状態:'+a['use_state'],'設計状態:'+state['design_state'],
             '対象階層:'+nodes[nid]['scope']] + state['identity_terms'])
        data={**a,'design_state':state['design_state'],
              'source_node_member':nodes[nid]['source_member'],
              'source_node_sha256':nodes[nid]['source_sha256']}
        source_records.append(_record('EPISODE_USE',aid,data,tags))
    # Each real PKDB SOURCE requires its own bytes, so that unrelated episodes
    # cannot be combined into a false AND-match by source-level tag union.
    candidates=[]; expected_names=set()
    for record in source_records:
        name=_source_path(record['record_id'],valid_tag,stop)
        expected_names.add(name)
        bytes_expected=canonical(record)
        sha=hashlib.sha256(bytes_expected).hexdigest()
        candidates.append({'item_id':record['record_id'], 'kind':record['record_kind'],
             'source_member':name,'source_sha256':sha,
             'search_terms':record['search_terms'],
             'db_record_status':'NOT_COMMITTED',
             'source_locator':None,'source_role':None})
    found={p for p in files if p.startswith(RECORD_DIR+'/')}
    if found and found != expected_names:
        stop('USAGE_SOURCE_ARTIFACT_COVERAGE_MISMATCH')
    if found:
        for record in source_records:
            filename=_source_path(record['record_id'],valid_tag,stop)
            if files[filename]!=canonical(record):
                stop('USAGE_SOURCE_ARTIFACT_NOT_CANONICAL_OR_MISMATCH:'+record['record_id'])
    return {'schema_version':SCHEMA, 'decision':'PASS_CANDIDATE_USAGE_INDEX',
            'candidate_not_canon':True,'db_mutated':False,
            'node_count':len(nodes), 'assignment_count':len(assignments),
            'total_source_units':len(candidates),
            'materialization_state':'VERIFIED_IN_PACK' if found else 'PREVIEW_ONLY_NOT_MATERIALIZED',
            'source_per_usage_required':True,
            'search_units':candidates,
            'index_authority':INDEX_NAME,
            'no_auto_commit':True}


def materialize_candidates(files, knowledge, episodes, valid_tag, safe_name, stop):
    """Create deterministic bytes for a local candidate pack build; no DB write."""
    r=verify_design_usage(files,knowledge,episodes,valid_tag,safe_name,stop)
    if r is None:stop('USAGE_INDEX_MISSING')
    if r['materialization_state']!='PREVIEW_ONLY_NOT_MATERIALIZED':
        stop('USAGE_ALREADY_MATERIALIZED')
    # v0419 preview output includes each canonical record as a repeatable recipe;
    # reconstruct by calling _record from the same validated source inputs.
    obj=json.loads(files[INDEX_NAME].decode('utf-8-sig'))
    nodes={n['item_id']:n for n in knowledge['nodes']}
    states={r['node_id']:r for r in obj['node_statuses']}
    artifacts={}
    for nid,n in nodes.items():
        row=states[nid]
        tags=unique_terms(n['search_terms']+['記録種別:設計事項','設計事項:'+nid,'設計状態:'+row['design_state']])
        data={**row,'scope':n['scope'],'name':n['name'],
              'source_node_member':n['source_member'],'source_node_sha256':n['source_sha256']}
        artifacts[_source_path(nid,valid_tag,stop)]=canonical(_record('DESIGN_NODE',nid,data,tags))
    for a in obj['assignments']:
        nid=a['node_id'];row=states[nid];aid=a['assignment_id'];n=nodes[nid]
        tags=unique_terms(['記録種別:話別使用','設計事項:'+nid,'使用記録:'+aid,
               '話:'+a['episode_id'],'使用関係:'+a['relation'],'使用状態:'+a['use_state'],
               '設計状態:'+row['design_state'],'対象階層:'+n['scope']] + row['identity_terms'])
        data={**a,'design_state':row['design_state'],
              'source_node_member':n['source_member'],'source_node_sha256':n['source_sha256']}
        artifacts[_source_path(aid,valid_tag,stop)]=canonical(_record('EPISODE_USE',aid,data,tags))
    return artifacts
