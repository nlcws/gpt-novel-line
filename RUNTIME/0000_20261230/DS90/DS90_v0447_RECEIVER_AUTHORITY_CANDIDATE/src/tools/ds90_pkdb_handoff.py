#!/usr/bin/env python3
"""DS90-owned design-tag ledger -> exact PKDB CORE COMMIT input.

Nul/MT00 receives a fully-authored request and performs its existing commit/packaging job.
Neither cards nor MT00 are used to infer or revise tag meaning.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile
import shutil

LEDGER = 'DS90_DESIGN_TAG_LEDGER_v001'
QUEUE = 'DS90_TAG_LINK_QUEUE_v001'
SOURCE_ROLES = {'PRIMARY','SECONDARY','USER_DECLARATION','DERIVED'}
EXT_MEDIA = {'.txt':'text/plain','.md':'text/markdown','.json':'application/json',
             '.jsonl':'application/x-ndjson','.tsv':'text/tab-separated-values',
             '.csv':'text/csv','.yaml':'application/yaml','.yml':'application/yaml'}
MAX_ITEMS = 5000

class Stop(Exception): pass

def stop(reason): raise Stop(reason)

def read_json(path):
    data=Path(path).read_bytes()
    if len(data)>12_000_000:stop('INPUT_EXCEEDS_LIMIT')
    return json.loads(data.decode('utf-8'))

def canon(obj):return json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode('utf-8')
def digest(data):return hashlib.sha256(data).hexdigest()

def write_json(path, obj):
    path=Path(path)
    if not path.parent.is_dir() or path.is_symlink():stop('OUTPUT_DESTINATION_INVALID')
    fd,tmp=tempfile.mkstemp(prefix='.ds90-write-',dir=path.parent)
    try:
        with os.fdopen(fd,'wb') as f:
            f.write(json.dumps(obj,ensure_ascii=False,indent=2).encode('utf8')+b'\n')
            f.flush();os.fsync(f.fileno())
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)

def valid_tag(t):
    return (isinstance(t,str) and bool(t.strip()) and t==t.strip()
            and len(t)<=128 and not any(ord(c)<32 for c in t))

def valid_locator(s):
    if not isinstance(s,str) or not s or ':' in s or '\\' in s:return False
    p=Path(s)
    return not p.is_absolute() and all(x not in ('..','.') for x in p.parts) and len(p.parts)>=2

def normalize_item(item):
    if not isinstance(item,dict):stop('ITEM_INVALID')
    iid=item.get('item_id');tags=item.get('search_terms');loc=item.get('source_locator')
    if not isinstance(iid,str) or not iid.strip() or iid!=iid.strip() or len(iid)>200:stop('ITEM_ID_INVALID')
    if not isinstance(tags,list) or not tags or not all(valid_tag(x) for x in tags) or len(set(tags))!=len(tags):stop('TAGS_INVALID:'+iid)
    if not valid_locator(loc):stop('LOCATOR_INVALID:'+iid)
    sha=item.get('source_sha256')
    if sha is not None and (not isinstance(sha,str) or len(sha)!=64 or any(x not in '0123456789abcdef' for x in sha)):stop('SHA_INVALID:'+iid)
    state=item.get('state')
    if state not in ('PENDING_ARTIFACT','PENDING_COMMIT'):stop('STATE_INVALID:'+iid)
    if item.get('record_status') != 'NOT_COMMITTED':stop('IMPROPER_COMMIT_CLAIM:'+iid)
    if state=='PENDING_ARTIFACT' and sha is not None:stop('PREMATURE_SHA:'+iid)
    if state=='PENDING_COMMIT' and sha is None:stop('MISSING_MATERIALIZED_SHA:'+iid)
    role=item.get('source_role')
    # Source role may be unknown while design is not yet materialized; never guess at COMMIT time.
    if role is not None and role not in SOURCE_ROLES:stop('SOURCE_ROLE_UNSUPPORTED:'+iid)
    aliases=item.get('source_aliases',[])
    if not isinstance(aliases,list) or any(not valid_tag(x) for x in aliases) or len(aliases)!=len(set(aliases)):stop('ALIASES_INVALID:'+iid)
    return {'item_id':iid,'search_terms':list(tags),'source_locator':loc,'source_sha256':sha,
            'state':state,'record_status':'NOT_COMMITTED','kind':item.get('kind'),
            'source_role':role,'source_aliases':list(aliases)}

def incoming_queue(obj):
    q=obj.get('tagLinkQueue',obj) if isinstance(obj,dict) else None
    if not isinstance(q,dict) or q.get('schema_version')!=QUEUE or not isinstance(q.get('items'),list):stop('QUEUE_SCHEMA_INVALID')
    if q.get('state')!='UNCOMMITTED':stop('QUEUE_ALREADY_COMMITTED_OR_UNKNOWN')
    if len(q['items'])>MAX_ITEMS:stop('QUEUE_TOO_LARGE')
    return [normalize_item(i) for i in q['items']]

def stage(ledger, queue, replace_ids):
    base=ledger or {'schema_version':LEDGER,'record_status':'NOT_COMMITTED','items':[],'replacements':[]}
    if base.get('schema_version')!=LEDGER or base.get('record_status')!='NOT_COMMITTED' or not isinstance(base.get('items'),list):stop('LEDGER_SCHEMA_INVALID')
    prev={}
    for item in base['items']:
        a=normalize_item(item)
        if a['item_id'] in prev:stop('LEDGER_DUPLICATE_ID:'+a['item_id'])
        prev[a['item_id']]=a
    audit=list(base.get('replacements',[]))
    if not isinstance(audit,list):stop('LEDGER_HISTORY_INVALID')
    ids=set()
    for item in incoming_queue(queue):
        iid=item['item_id']
        if iid in ids:stop('QUEUE_DUPLICATE_ID:'+iid)
        ids.add(iid)
        if iid not in prev or prev[iid]==item:
            prev[iid]=item
        elif iid in replace_ids:
            audit.append({'item_id':iid,'before_sha256':digest(canon(prev[iid])),'after_sha256':digest(canon(item))})
            prev[iid]=item
        else:stop('ITEM_CONFLICT_REQUIRES_EXPLICIT_REPLACE:'+iid)
    return {'schema_version':LEDGER,'record_status':'NOT_COMMITTED','items':[prev[x] for x in sorted(prev)],
            'replacements':audit}

def collect_at_transfer(queue_documents, expected_item_ids=None, replace_ids=None):
    """Combine already determined DS90 output queues only at transfer.

    This operation does not infer tags, perform a DB commit, or assert that
    all chat turns have been captured. The caller supplies the authoritative
    design outputs from the current work state.
    """
    if not isinstance(queue_documents,list) or not queue_documents:stop('DESIGN_OUTPUTS_REQUIRED')
    combined=None
    replace_ids=set(replace_ids or [])
    for index,document in enumerate(queue_documents):
        if not isinstance(document,dict):stop('DESIGN_OUTPUT_INVALID:'+str(index))
        if 'tagLinkQueue' in document and document.get('decision') != 'PASS':
            stop('DESIGN_RESULT_NOT_CONFIRMED:'+str(index))
        queue=document.get('tagLinkQueue',document)
        combined=stage(combined,queue,replace_ids)
    actual={x['item_id'] for x in combined['items']}
    if expected_item_ids is not None:
        if not isinstance(expected_item_ids,list) or len(set(expected_item_ids))!=len(expected_item_ids):
            stop('EXPECTED_ITEM_IDS_INVALID')
        expected=set(expected_item_ids)
        if actual!=expected:stop('TRANSFER_ITEM_COVERAGE_MISMATCH')
    return combined

def build_source_record(old, ident, logical, rev, aliases, tags, supersedes, payload):
    """Preserve immutable/source-history metadata when only tags or locator are updated."""
    return {'schema_version':'PKDB_RECORD_SCHEMA_v004','record_id':ident,'logical_id':logical,
        'record_type':'SOURCE','status':old['status'] if old else 'CONFIRMED','revision':rev,
        'scope':old['scope'] if old else {'kind':'GLOBAL','dimensions':[]},
        'source_refs':old['source_refs'] if old else [],
        'provenance_refs':old['provenance_refs'] if old else [],
        'aliases':aliases,'search_terms':tags,
        'preservation':old['preservation'] if old else [],'supersedes_refs':supersedes,'payload':payload}

def shelf_bytes(root,loc):
    root=Path(root)
    if not root.is_dir() or root.is_symlink():stop('SHELF_ROOT_INVALID')
    rel=Path(loc)
    p=root/rel
    for n in range(1,len(rel.parts)+1):
        if (root/Path(*rel.parts[:n])).is_symlink():stop('SOURCE_SYMLINK:'+loc)
    if not p.is_file() or not p.resolve().is_relative_to(root.resolve()):stop('SOURCE_NOT_MOUNTED:'+loc)
    if p.suffix.lower() not in EXT_MEDIA:stop('SOURCE_FORMAT_UNSUPPORTED:'+loc)
    data=p.read_bytes()
    if len(data)>50_000_000:stop('SOURCE_TOO_LARGE:'+loc)
    try:data.decode('utf8')
    except UnicodeDecodeError:stop('SOURCE_NOT_UTF8:'+loc)
    return data

REVISION_RECONCILIATION = 'DS90_VERIFIED_DESIGN_TAG_RECONCILIATION_v001'


def _verified_item_map(intake):
    """Match materialized design SOURCE units, never a story-card tag projection.

    v0419 usage nodes intentionally supersede the v0418 knowledge-node tag
    projection: both carry the same node ID, but different source artifacts.
    """
    items = {x['item_id']: {'tags': set(x['search_terms']),
             'sha256': x['card_sha256'], 'source_member': x['card_path_in_archive']}
             for x in intake['items']}
    knowledge = intake.get('design_knowledge_index')
    if knowledge:
        for x in knowledge['nodes']:
            iid = x['item_id']
            if iid in items: stop('RECONCILE_DUPLICATE_DESIGN_ID:'+iid)
            items[iid] = {'tags': set(x['search_terms']),
                          'sha256': x['source_sha256'], 'source_member': x['source_member']}
    usage = intake.get('design_usage_index')
    if usage:
        if usage.get('materialization_state') != 'VERIFIED_IN_PACK':
            stop('RECONCILE_USAGE_NOT_MATERIALIZED')
        for x in usage['search_units']:
            iid = x['item_id']
            if iid in items and (not knowledge or iid not in {k['item_id'] for k in knowledge['nodes']}):
                stop('RECONCILE_DUPLICATE_DESIGN_ID:'+iid)
            items[iid] = {'tags': set(x['search_terms']),
                          'sha256': x['source_sha256'], 'source_member': x['source_member']}
    return items


def _checked_ledger(ledger, authoritative, label):
    if not isinstance(ledger, dict) or ledger.get('schema_version') != LEDGER or ledger.get('record_status') != 'NOT_COMMITTED':
        stop('RECONCILE_'+label+'_LEDGER_SCHEMA_INVALID')
    raw=ledger.get('items')
    if not isinstance(raw,list) or len(raw)>MAX_ITEMS:
        stop('RECONCILE_'+label+'_LEDGER_ITEMS_INVALID')
    observed={}
    for item in raw:
        x=normalize_item(item)
        iid=x['item_id']
        if iid in observed:stop('RECONCILE_'+label+'_DUPLICATE_ITEM:'+iid)
        if x['state']!='PENDING_COMMIT' or x['source_sha256'] is None:
            stop('RECONCILE_'+label+'_SOURCE_NOT_MATERIALIZED:'+iid)
        if iid not in authoritative:stop('RECONCILE_'+label+'_UNPROVEN_ITEM:'+iid)
        expected=authoritative[iid]
        if set(x['search_terms']) != expected['tags'] or x['source_sha256']!=expected['sha256']:
            stop('RECONCILE_'+label+'_SOURCE_TAG_MISMATCH:'+iid)
        if not x['source_locator'].endswith('/'+expected['source_member']):
            stop('RECONCILE_'+label+'_SOURCE_MEMBER_MISMATCH:'+iid)
        observed[iid]=x
    if set(observed)!=set(authoritative):
        stop('RECONCILE_'+label+'_INCOMPLETE_DESIGN_INVENTORY')
    return observed


def verified_revision_reconciliation(previous_archive, current_archive, previous_ledger, current_ledger):
    """Derive replacement permission only from two fully verified design ZIPs.

    Both ledgers must cover the full verified design inventory, bind every item to
    actual SOURCE bytes, and preserve source locator identity on every shared item.
    No user-supplied 'tags_to_remove' is trusted without an upstream design diff.
    """
    from ds90_design_pack_intake import inspect, IntakeStop
    try:
        result=inspect(Path(current_archive), previous_archive=Path(previous_archive))
        previous=inspect(Path(previous_archive))
    except (IntakeStop, OSError, ValueError) as exc:
        stop('RECONCILE_DESIGN_INTAKE_REJECTED:'+str(exc))
    if result.get('decision')!='PASS_INTAKE_ONLY' or previous.get('decision')!='PASS_INTAKE_ONLY':
        stop('RECONCILE_DESIGN_NOT_VERIFIED')
    old_items=_checked_ledger(previous_ledger,_verified_item_map(previous),'PREVIOUS')
    new_items=_checked_ledger(current_ledger,_verified_item_map(result),'CURRENT')
    # Shared item identity and SOURCE location must remain unchanged.
    for iid in set(old_items) & set(new_items):
        if old_items[iid]['source_locator']!=new_items[iid]['source_locator']:
            stop('RECONCILE_SOURCE_MOVED_REQUIRES_SEPARATE_MIGRATION:'+iid)
    before,after={},{}
    for bucket,items in [(before,old_items),(after,new_items)]:
        for x in items.values():
            loc=x['source_locator']
            g=bucket.setdefault(loc,{'tags':set(),'sha256':x['source_sha256'],'item_ids':set()})
            if g['sha256']!=x['source_sha256']:
                stop('RECONCILE_MULTIPLE_SOURCE_BYTES_AT_ONE_LOCATOR:'+loc)
            g['tags'].update(x['search_terms']);g['item_ids'].add(x['item_id'])
    affected={}
    # Do not silently treat retired SOURCE locations as blank records; that
    # requires a separate explicit locator/status decision, not just tag cleanup.
    for loc,old in before.items():
        new=after.get(loc)
        if new is None:stop('RECONCILE_RETIRED_SOURCE_REQUIRES_REVIEW:'+loc)
        if old['tags']!=new['tags']:
            affected[loc]={'previous_tags':sorted(old['tags']),
                           'target_tags':sorted(new['tags']),
                           'previous_source_sha256':old['sha256'],
                           'current_source_sha256':new['sha256'],
                           'item_ids_before':sorted(old['item_ids']),
                           'item_ids_after':sorted(new['item_ids']),
                           'tags_to_deactivate':sorted(old['tags']-new['tags'])}
    delta=result['revision_delta']
    # Do not replace tags unless the verified revision actually changed some
    # registered tags. This remains a candidate plan, not COMMIT authority.
    if affected and not any(x['tags_to_deactivate'] or x['tags_to_add'] for x in delta['changes']):
        stop('RECONCILE_NO_VERIFIED_TAG_CHANGE')
    return {'schema_version':REVISION_RECONCILIATION,
            'previous_design_sha256':previous['source_archive_sha256'],
            'current_design_sha256':result['source_archive_sha256'],
            'affected_sources':affected,
            'verified_delta_change_count':delta['change_count'],
            'verified_delta_counts':delta['counts'],
            'db_mutated':False, 'commit_executed':False,
            'canonical_adoption_proved':False}


AUTO_BIND_SCHEMA = 'DS90_VERIFIED_PACK_AUTO_LEDGER_v001'


def _verified_pack_for_auto(archive, previous_archive=None):
    """Intake is the only source of design tag truth. Never parse cards as tags."""
    from ds90_design_pack_intake import inspect, IntakeStop
    try:
        return inspect(Path(archive), previous_archive=previous_archive)
    except (IntakeStop, OSError, ValueError) as exc:
        stop('AUTOBIND_DESIGN_INTAKE_REJECTED:' + str(exc))


def _auto_bind_ledger(intake, source_prefix, shelf_root, *, requested_role=None,
                      current=True):
    """Construct the ENTIRE ledger from verified design units, not user-authored tags.

    source_prefix is an explicitly provided shelf placement (not a guessed project
    ID). For the current archive, exact shelf bytes must already exist and match.
    For the previous archive, the previous zip's verified SOURCE hashes are used;
    their superseded bytes need not be overwritten back into the current shelf.
    """
    if not valid_locator(source_prefix+'/file.md') or '/' not in source_prefix:
        stop('AUTOBIND_EXPLICIT_SOURCE_PREFIX_REQUIRED')
    if requested_role is not None and requested_role not in SOURCE_ROLES:
        stop('AUTOBIND_SOURCE_ROLE_INVALID')
    units=_verified_item_map(intake)
    if not units or len(units)>MAX_ITEMS:
        stop('AUTOBIND_DESIGN_UNITS_INVALID')
    items=[]
    for iid,info in sorted(units.items()):
        member=info['source_member']
        if (not isinstance(member,str) or not member or member.startswith('/') or
            '\\' in member or '..' in Path(member).parts or ':' in member):
            stop('AUTOBIND_SOURCE_MEMBER_UNSAFE:'+iid)
        loc=source_prefix.rstrip('/')+'/'+member
        if not valid_locator(loc):stop('AUTOBIND_LOCATOR_INVALID:'+iid)
        tags=sorted(info['tags'])
        if current:
            mounted=shelf_bytes(shelf_root,loc)
            if digest(mounted)!=info['sha256']:
                stop('AUTOBIND_CURRENT_SOURCE_HASH_MISMATCH:'+iid)
        items.append({'item_id':iid,'search_terms':tags,
                      'source_locator':loc,'source_sha256':info['sha256'],
                      'state':'PENDING_COMMIT','record_status':'NOT_COMMITTED',
                      'source_role':requested_role,'source_aliases':[]})
    # One source may be used by multiple units, but never with conflicting bytes.
    grouped={}
    for item in items:
        loc=item['source_locator']
        existing=grouped.get(loc)
        if existing is None:grouped[loc]=item['source_sha256']
        elif existing!=item['source_sha256']:
            stop('AUTOBIND_SHARED_LOCATOR_CONFLICT:'+loc)
    return {'schema_version':LEDGER,'record_status':'NOT_COMMITTED',
            'items':items,'replacements':[]}


def verified_pack_auto_ledger(current_pack, shelf_root, source_prefix, *,
                              source_role=None, previous_pack=None):
    """Create proven, read-only ledgers without hand-authoring a second tag table.

    All design content comes from verified packs and all current artifact bytes
    from the mounted shelf. The caller still decides shelf placement/authority.
    """
    previous = (_verified_pack_for_auto(previous_pack) if previous_pack else None)
    current = _verified_pack_for_auto(current_pack,
                                      previous_archive=previous_pack if previous_pack else None)
    now = _auto_bind_ledger(current,source_prefix,shelf_root,
                            requested_role=source_role,current=True)
    old = (_auto_bind_ledger(previous,source_prefix,shelf_root,
                             requested_role=source_role,current=False)
           if previous is not None else None)
    proof = (verified_revision_reconciliation(previous_pack,current_pack,old,now)
             if old is not None else None)
    return {'schema_version':AUTO_BIND_SCHEMA,'current_ledger':now,
            'previous_ledger':old,'reconciliation':proof,
            'current_design_sha256':current['source_archive_sha256'],
            'previous_design_sha256':previous['source_archive_sha256'] if previous else None,
            'source_prefix':source_prefix,'role_declared':source_role is not None,
            'tag_total':sum(len(x['search_terms']) for x in now['items']),
            'item_count':len(now['items']),
            'db_mutated':False,'canon_adoption_proved':False}


def prepare(ledger, shelf_root, db_root, core_root, *, reconciliation=None, strict_autobind=False):
    if ledger.get('schema_version')!=LEDGER or ledger.get('record_status')!='NOT_COMMITTED':stop('LEDGER_SCHEMA_INVALID')
    items=[normalize_item(x) for x in ledger.get('items',[])]
    if not items:stop('LEDGER_EMPTY')
    if len(items)>MAX_ITEMS:stop('LEDGER_TOO_LARGE')
    # Use the mounted PKDB core, not a duplicated schema or independent state resolver.
    src=Path(core_root)/'src'
    if not (src/'pkdb_api.py').is_file():stop('PKDB_CORE_MISSING')
    sys.path.insert(0,str(src))
    from pkdb_readview_v016 import load_volume_headers,snapshot_descriptor_headers,validate_routine_headers,record_meta_maps,load_records_by_ids
    from pkdb_incremental_v002 import validate_candidate_incremental
    from jsonschema import Draft202012Validator
    vols=load_volume_headers(Path(db_root))
    if not vols:stop('DB_VOLUMES_MISSING')
    issues=validate_routine_headers(vols)
    if issues:stop('DB_HEADER_INVALID:'+str(issues[:3]))
    snap=snapshot_descriptor_headers(vols)
    if reconciliation is not None and reconciliation.get('schema_version')!=REVISION_RECONCILIATION:
        stop('RECONCILE_PROOF_INVALID')
    meta,_,_=record_meta_maps(vols)
    # Inspect only SOURCE current revisions: the DB index identifies records to load.
    source_ids=[rid for rid,m in meta.items() if m['record_type']=='SOURCE']
    sources=load_records_by_ids(vols,source_ids)
    latest={}
    for r in sources.values():
        if r.get('status')=='REJECTED':continue
        loc=r.get('payload',{}).get('locator')
        if not loc:continue
        old=latest.get(loc)
        if old is None or r['revision']>old['revision']:latest[loc]=r
        elif r['revision']==old['revision'] and r['record_id']!=old['record_id']:stop('MULTIPLE_CURRENT_SOURCE_RECORDS:'+loc)
    grouped={}
    seen=set()
    for i in items:
        iid=i['item_id'];loc=i['source_locator']
        if iid in seen:stop('DUPLICATE_LEDGER_ITEM:'+iid)
        seen.add(iid)
        source_existing=latest.get(loc)
        effective_role=i['source_role'] if i['source_role'] is not None else (
            source_existing.get('payload',{}).get('source_role') if source_existing else None)
        if effective_role not in SOURCE_ROLES:stop('SOURCE_ROLE_MISSING:'+iid)
        data=shelf_bytes(shelf_root,loc);sha=digest(data)
        if i['source_sha256'] is not None and i['source_sha256']!=sha:stop('SOURCE_HASH_MISMATCH:'+iid)
        g=grouped.setdefault(loc,{'source_sha256':sha,'source_role':effective_role, 'tags':set(), 'aliases':set(), 'item_ids':[]})
        if g['source_sha256']!=sha or g['source_role']!=effective_role:stop('SOURCE_GROUP_CONFLICT:'+loc)
        g['tags'].update(i['search_terms']);g['aliases'].update(i['source_aliases']);g['item_ids'].append(iid)
    if reconciliation is not None:
        absent=set(reconciliation['affected_sources'])-set(grouped)
        if absent:stop('RECONCILE_AFFECTED_LOCATOR_MISSING:'+','.join(sorted(absent)))
    candidates=[];plan=[]
    for loc,g in sorted(grouped.items()):
        old=latest.get(loc)
        if old and old.get('payload',{}).get('source_role')!=g['source_role']:stop('SOURCE_ROLE_CHANGE_NOT_AUTHORIZED:'+loc)
        if old and 'SOURCE_LINK' in old.get('preservation',[]) and old.get('payload',{}).get('sha256')!=g['source_sha256']:
            stop('SOURCE_OBJECT_INGEST_REQUIRED:'+loc)
        proof=(reconciliation or {}).get('affected_sources',{}).get(loc)
        if proof:
            if old is None:stop('RECONCILE_DB_SOURCE_MISSING:'+loc)
            if set(old.get('search_terms',[]))!=set(proof['previous_tags']):
                stop('RECONCILE_DB_TAG_BASELINE_MISMATCH:'+loc)
            if old.get('payload',{}).get('sha256')!=proof['previous_source_sha256']:
                stop('RECONCILE_DB_SOURCE_BASELINE_MISMATCH:'+loc)
            if g['source_sha256']!=proof['current_source_sha256']:
                stop('RECONCILE_CURRENT_SOURCE_HASH_MISMATCH:'+loc)
            if g['tags']!=set(proof['target_tags']):
                stop('RECONCILE_TARGET_TAGS_MISMATCH:'+loc)
            if set(g['item_ids'])!=set(proof['item_ids_after']):
                stop('RECONCILE_TARGET_ITEMS_MISMATCH:'+loc)
        # Preserve every existing registered tag; evidence may add, never subtract.
        tags=sorted(g['tags'] | set(old.get('search_terms',[]) if old else []))
        aliases=sorted(g['aliases'] | set(old.get('aliases',[]) if old else []))
        # Existing record fields are authoritative unless explicitly changed by DS90.
        # Rebuilding an update from blank metadata silently destroys provenance.
        previous_payload = old.get('payload',{}) if old else {}
        payload={**previous_payload,'source_role':g['source_role'],'locator':loc,'sha256':g['source_sha256'],
                 'media_type':previous_payload.get('media_type',EXT_MEDIA[Path(loc).suffix.lower()])}
        old_payload=old.get('payload') if old else None
        if old and old_payload==payload and set(old['search_terms'])==set(tags) and set(old['aliases'])==set(aliases):
            plan.append({'source_locator':loc,'item_ids':sorted(g['item_ids']),'action':'UNCHANGED','record_id':old['record_id']})
            continue
        if old:
            rev=old['revision']+1;logical=old['logical_id'];ss=[old['record_id']]
            ident='SRC-DS90-'+digest(canon([loc,rev,payload,tags,aliases]))[:32].upper()
            action='SUPERSEDE'
        else:
            h=digest(loc.encode('utf8')).upper();ident='SRC-CUR-'+h;logical='LID-'+ident;rev=1;ss=[];action='CREATE'
        record=build_source_record(old,ident,logical,rev,aliases,tags,ss,payload)
        candidates.append(record)
        plan.append({'source_locator':loc,'item_ids':sorted(g['item_ids']),'action':action,
                    'record_id':ident,'prior_record_id':old['record_id'] if old else None,
                    'tags_deactivated_by_verified_revision':[]})
    if candidates:
        schema=read_json(Path(core_root)/'schema/PKDB_RECORD_SCHEMA_v004.json')
        problems=validate_candidate_incremental(vols,candidates,schema)
        if problems:stop('PKDB_CORE_PRECHECK_REJECTED:'+str(problems[:4]))
    digest_part=digest(canon([snap['snapshot_sha256'],candidates]))[:24].upper()
    commit={'commit_schema_version':'PKDB_COMMIT_REQUEST_v001','commit_id':'CMT-DS90-'+digest_part,
            'base_snapshot_sha256':snap['snapshot_sha256'],'mode':'ATOMIC','records':candidates}
    schema=read_json(Path(core_root)/'schema/PKDB_COMMIT_REQUEST_SCHEMA_v001.json')
    if candidates:
        errs=list(Draft202012Validator(schema).iter_errors(commit))
        if errs:stop('PKDB_COMMIT_REQUEST_SCHEMA_REJECTED:'+errs[0].message)
    else:
        commit=None
    return {'schema_version':'DS90_PKDB_TRANSFER_HANDOFF_v001','decision':'READY' if candidates else 'NO_CHANGES',
            'registration_origin':'DESIGNER_STAGE_ONLY','db_mutated':False,'commit_request':commit,
            'source_plan':plan,'source_count':len(plan),'record_create_or_supersede_count':len(candidates),
            'requires_mt00_existing_commit':len(candidates)>0,'base_snapshot_sha256':snap['snapshot_sha256'],
            'revision_reconciliation': {'schema_version':REVISION_RECONCILIATION,
                'previous_design_sha256':reconciliation['previous_design_sha256'],
                'current_design_sha256':reconciliation['current_design_sha256'],
                'sources_tag_replaced':0,
                'sources_revision_verified':len(reconciliation['affected_sources']),
                'db_mutated':False} if reconciliation is not None else None}

def main():
    ap=argparse.ArgumentParser()
    sp=ap.add_subparsers(dest='action',required=True)
    st=sp.add_parser('stage');st.add_argument('--queue',type=Path,required=True);st.add_argument('--ledger',type=Path);st.add_argument('--out',type=Path,required=True);st.add_argument('--replace-item',action='append',default=[])
    pr=sp.add_parser('prepare');pr.add_argument('--ledger',type=Path);pr.add_argument('--queue',type=Path,action='append',default=[]);pr.add_argument('--expected-item-ids',type=Path);pr.add_argument('--replace-item',action='append',default=[]);pr.add_argument('--shelf-root',type=Path,required=True);pr.add_argument('--db-root',type=Path,required=True);pr.add_argument('--pkdb-core',type=Path,required=True);pr.add_argument('--out-dir',type=Path,required=True)
    pr.add_argument('--previous-design-pack',type=Path)
    pr.add_argument('--current-design-pack',type=Path)
    pr.add_argument('--previous-ledger',type=Path)
    pr.add_argument('--source-prefix',help='explicit current shelf placement; with --current-design-pack omits manual ledgers')
    pr.add_argument('--source-role',choices=sorted(SOURCE_ROLES),help='explicit role for new SOURCEs in auto-ledger mode')
    live=sp.add_parser('live-update')
    live.add_argument('--state',type=Path,help='prior staged design state JSON; absent for first event')
    live.add_argument('--workspace',type=Path,help='previous DS90_DESIGN_WORKSPACE_v001 snapshot; exclusive with --state')
    live.add_argument('--project-key',required=True,help='explicit project identity (no runtime default)')
    live_inputs=live.add_mutually_exclusive_group(required=True)
    live_inputs.add_argument('--events',type=Path,help='DS90-authored source-evidenced events JSON array (legacy)')
    live_inputs.add_argument('--design-output',type=Path,help='DS90 design output; event IDs/revisions generated internally')
    live.add_argument('--audit-tags',action='store_true',help='explicit optional lexical tag coverage audit; not routine design')
    live.add_argument('--source-root',type=Path,help='verified current shelf root (only for --design-output)')
    live.add_argument('--source-locator',action='append',default=[],help='current shelf relative SOURCE; may repeat; never infer from tags')
    live.add_argument('--out-dir',type=Path,required=True,help='new isolated candidate-output directory')
    args=ap.parse_args()
    try:
        if args.action=='stage':
            obj=stage(read_json(args.ledger) if args.ledger else None,read_json(args.queue),set(args.replace_item));write_json(args.out,obj)
            result={'decision':'PASS','count':len(obj['items']),'ledger':str(args.out),'db_mutated':False}
        elif args.action=='live-update':
            from ds90_design_live_state import (new_state,apply_changes,index_preview,LiveStop)
            from ds90_design_workspace_lifecycle import (validate_workspace,workspace_from_state)
            from ds90_design_review_continuation import (load_review_journal,
                workspace_with_review_journal, reconcile_review_round)
            if args.state and args.workspace:stop('WORKSPACE_AND_STATE_EXCLUSIVE')
            try:
                state=(validate_workspace(read_json(args.workspace),project_key=args.project_key)
                       if args.workspace else read_json(args.state) if args.state else new_state(args.project_key))
            except LiveStop as exc:stop(str(exc))
            if state.get('project_key')!=args.project_key:stop('LIVE_PROJECT_MISMATCH')
            prior_review_journal=load_review_journal(read_json(args.workspace) if args.workspace else None,
                                                     project_key=args.project_key)
            has_prior_review_journal=bool(args.workspace and
                'source_review_journal' in read_json(args.workspace))
            review_journal=prior_review_journal
            next_review=None
            if bool(args.source_root) != bool(args.source_locator):stop('SOURCE_COVERAGE_ROOT_LOCATOR_PAIR_REQUIRED')
            if args.source_locator and not args.design_output:stop('SOURCE_COVERAGE_DESIGN_OUTPUT_REQUIRED')
            if len(set(args.source_locator)) != len(args.source_locator):stop('SOURCE_COVERAGE_DUPLICATE_LOCATOR')
            try:
                if args.design_output:
                    from ds90_design_output_intake import apply_design_output
                    design_result=read_json(args.design_output)
                    source_resolution=None
                    if args.source_locator:
                        from ds90_design_source_resolution import incorporate_source_reviews
                        bound_sources={loc:shelf_bytes(args.source_root,loc) for loc in args.source_locator}
                        if 'source_review' in design_result or has_prior_review_journal:
                            (design_result,source_resolution,source_coverage,
                             review_journal,next_review)=reconcile_review_round(
                                state,design_result,bound_sources,prior_review_journal)
                        else:
                            # Legacy v0433 behavior: no extra review artifacts.
                            from ds90_design_source_coverage import audit_source_documents
                            source_coverage = audit_source_documents(design_result,bound_sources)
                    else:
                        if 'source_review' in design_result:
                            raise LiveStop('SOURCE_REVIEW_REQUIRES_BOUND_SOURCE')
                        source_coverage=None
                    new, audits, design_intake = apply_design_output(
                        state,design_result,allow_empty=source_resolution is not None)
                    tag_coverage=None
                    if args.audit_tags:
                        from ds90_design_text_coverage import audit_design_output
                        from ds90_compact_tag_authoring import normalize_design_output
                        normalized_design_result, _ = normalize_design_output(design_result)
                        tag_coverage=audit_design_output(normalized_design_result)
                else:
                    events=read_json(args.events)
                    if isinstance(events,dict) and events.get('schema_version')=='DS90_DESIGN_EVENT_BATCH_v001':
                        events=events.get('events')
                    new, audits=apply_changes(state,events)
                    design_intake=None
                    tag_coverage=None
                    source_coverage=None
                    source_resolution=None
            except LiveStop as exc:stop(str(exc))
            target=args.out_dir
            if target.exists() or not target.parent.is_dir():stop('LIVE_OUTPUT_DIRECTORY_MUST_NOT_EXIST')
            temp=Path(tempfile.mkdtemp(prefix='.ds90-live-',dir=target.parent))
            try:
                write_json(temp/'DESIGN_LIVE_STATE.json',new)
                write_json(temp/'DESIGN_WORKSPACE.json',
                    workspace_with_review_journal(new,review_journal) if (next_review is not None or
                        has_prior_review_journal) else workspace_from_state(new))
                write_json(temp/'DESIGN_LIVE_INDEX_PREVIEW.json',index_preview(new))
                if tag_coverage is not None:
                    write_json(temp/'DESIGN_TAG_COVERAGE_AUDIT.json',tag_coverage)
                if source_coverage is not None:
                    write_json(temp/'DESIGN_SOURCE_COVERAGE_AUDIT.json',source_coverage)
                if source_resolution is not None:
                    write_json(temp/'DESIGN_SOURCE_REVIEW_RECONCILIATION.json',source_resolution)
                if next_review is not None:
                    write_json(temp/'DESIGN_SOURCE_REVIEW_NEXT.json',next_review)
                write_json(temp/'DESIGN_LIVE_CHANGE_AUDIT.json',{
                    'schema_version':'DS90_DESIGN_LIVE_CHANGE_AUDIT_v001',
                    'changes':audits,'previous_revision':state['revision'],
                    'current_revision':new['revision'],'db_mutated':False,
                    'canon_adoption_proved':False,
                    'pkdb_sync_state':'UNCOMMITTED_DESIGN_STAGE',
                    'registered_to_project_search':False,
                    'design_output_intake':design_intake,
                    'tag_coverage_audit': tag_coverage,
                    'source_coverage_state': ('AUDITED_CALLER_SELECTED_SHELF_BYTES' if source_coverage is not None
                                              else 'NOT_RUN_NO_SOURCE_BINDING'),
                    'review_next': ({k:v for k,v in next_review.items() if k!='next_unreviewed'}
                                    if next_review is not None else None),
                    'source_review_reconciliation': ({k:v for k,v in source_resolution.items() if k!='decisions'}
                                                     if source_resolution is not None else None),
                    'source_coverage_audit': ({k:v for k,v in source_coverage.items() if k!='sources'}
                                              if source_coverage is not None else None)})
                temp.rename(target)
            finally:
                if temp.exists():shutil.rmtree(temp)
            result={'decision':'STAGED_ONLY','state_revision':new['revision'],
                    'active_items':len(new['items']),'changes':len(audits),
                    'handoff_dir':str(target),'workspace_path':str(target/'DESIGN_WORKSPACE.json'),
                    'workspace_state':'PORTABLE_SESSION_INPUT_NOT_PERSISTED',
                    'design_output_intake':design_intake,
                    'tag_coverage_audit_decision': tag_coverage['decision'] if tag_coverage else None,
                    'db_mutated':False}
        else:
            auto=(args.source_prefix is not None)
            if auto:
                if (args.ledger or args.queue or args.previous_ledger or
                    not args.current_design_pack or args.expected_item_ids or args.replace_item):
                    stop('AUTOBIND_EXCLUSIVE_CURRENT_PACK_REQUIRED')
                prepared=verified_pack_auto_ledger(args.current_design_pack,args.shelf_root,
                    args.source_prefix,source_role=args.source_role,
                    previous_pack=args.previous_design_pack)
                ledger=prepared['current_ledger']
                revision=prepared['reconciliation']
            else:
                if args.source_role is not None:stop('SOURCE_ROLE_ONLY_ALLOWED_IN_AUTOBIND_MODE')
                if bool(args.ledger) == bool(args.queue):stop('PROVIDE_LEDGER_OR_DESIGN_OUTPUTS_EXCLUSIVELY')
                if args.queue:
                    expected=read_json(args.expected_item_ids) if args.expected_item_ids else None
                    ledger=collect_at_transfer([read_json(p) for p in args.queue],expected,args.replace_item)
                else:
                    if args.expected_item_ids or args.replace_item:stop('QUEUE_ARGUMENTS_WITH_LEDGER_UNSUPPORTED')
                    ledger=read_json(args.ledger)
                revision=None
                supplied=[args.previous_design_pack,args.current_design_pack,args.previous_ledger]
                if any(supplied):
                    if not all(supplied) or not args.ledger or args.queue:
                        stop('RECONCILE_REQUIRES_BOTH_DESIGN_PACKS_AND_BOTH_LEDGERS')
                    revision=verified_revision_reconciliation(args.previous_design_pack,
                        args.current_design_pack,read_json(args.previous_ledger),ledger)
            obj=prepare(ledger,args.shelf_root,args.db_root,args.pkdb_core,
                reconciliation=revision,strict_autobind=auto)
            target=args.out_dir
            if target.exists() or not target.parent.is_dir():stop('HANDOFF_DIRECTORY_MUST_NOT_EXIST')
            temp=Path(tempfile.mkdtemp(prefix='.ds90-handoff-',dir=target.parent))
            try:
                if obj['commit_request'] is not None:
                    write_json(temp/'PKDB_COMMIT_REQUEST.json',obj['commit_request'])
                    obj['commit_request_sha256']=digest((temp/'PKDB_COMMIT_REQUEST.json').read_bytes())
                obj['commit_request']=None  # handoff metadata, never duplicate the executable request
                write_json(temp/'DESIGN_TAG_LEDGER.json',ledger)
                if auto:
                    write_json(temp/'VERIFIED_PACK_BINDING_AUDIT.json',{
                        k:v for k,v in prepared.items() if k not in ('current_ledger','previous_ledger')})
                write_json(temp/'HANDOFF.json',obj)
                temp.rename(target)
            finally:
                if temp.exists():shutil.rmtree(temp)
            result={'decision':obj['decision'],'source_count':obj['source_count'],
                    'records':obj['record_create_or_supersede_count'],'handoff_dir':str(target),'db_mutated':False}
        print(json.dumps(result,ensure_ascii=False));return 0
    except (Stop,KeyError,OSError,ValueError,TypeError,ImportError) as exc:
        print(json.dumps({'decision':'STOP','reason':str(exc),'db_mutated':False},ensure_ascii=False),file=sys.stderr);return 2
if __name__=='__main__':raise SystemExit(main())
