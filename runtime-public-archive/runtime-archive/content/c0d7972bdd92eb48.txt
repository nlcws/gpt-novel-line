#!/usr/bin/env python3
"""v0435: Carry exact-SOURCE review decisions across ordinary design workspaces.

The journal is a portable session aid, never semantic proof or a PKDB register.
DS90 decides tags/DEFER/STRUCTURAL_ONLY; this module reuses the v0434 decision
path and v0433 lexical audit. A source revision invalidates old receipts for
that source rather than silently treating them as current evidence.
"""
from __future__ import annotations

import copy
import hashlib
import json
from ds90_design_live_state import LiveStop, _validated_state
from ds90_compact_tag_authoring import normalize_design_output
from ds90_design_source_coverage import audit_source_documents
from ds90_design_source_resolution import incorporate_source_reviews
from ds90_design_workspace_lifecycle import workspace_from_state

SCHEMA = 'DS90_SOURCE_REVIEW_JOURNAL_v001'
NEXT_SCHEMA = 'DS90_SOURCE_REVIEW_NEXT_v001'
MAX_RECORDS = 12000
MAX_NEXT = 64


def _digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True, ensure_ascii=False,
        separators=(',', ':')).encode('utf-8')).hexdigest()


def load_review_journal(workspace, *, project_key=None):
    """Accept old workspaces; validate optional new receipts against stage bytes."""
    if workspace is None:
        return {'schema_version':SCHEMA,'project_key':project_key,'records':[],
                'history':[], 'item_bindings':{}, 'semantic_completeness_proved':False,'db_mutated':False}
    journal = workspace.get('source_review_journal')
    bound_hash = workspace.get('source_review_journal_sha256')
    if journal is None and bound_hash is None:
        return {'schema_version':SCHEMA,'project_key':project_key or workspace['project_key'],
                'records':[], 'history':[], 'item_bindings':{}, 'semantic_completeness_proved':False,'db_mutated':False}
    if not isinstance(journal, dict) or not isinstance(bound_hash, str) or len(bound_hash)!=64:
        raise LiveStop('REVIEW_JOURNAL_ENVELOPE_INCOMPLETE')
    if _digest(journal) != bound_hash:
        raise LiveStop('REVIEW_JOURNAL_HASH_MISMATCH')
    if (journal.get('schema_version')!=SCHEMA or
        journal.get('project_key') != workspace.get('project_key') or
        (project_key is not None and journal.get('project_key')!=project_key) or
        journal.get('stage_sha256')!=workspace.get('stage_sha256') or
        journal.get('semantic_completeness_proved') is not False or
        journal.get('db_mutated') is not False or
        not isinstance(journal.get('records'), list) or
        not isinstance(journal.get('history'), list) or
        not isinstance(journal.get('item_bindings', {}), dict)):
        raise LiveStop('REVIEW_JOURNAL_SCOPE_OR_SCHEMA_INVALID')
    if len(journal['records'])>MAX_RECORDS or len(journal['history'])>MAX_RECORDS:
        raise LiveStop('REVIEW_JOURNAL_LIMIT_EXCEEDED')
    keys=set()
    if len(journal.get('item_bindings',{}))>5000: raise LiveStop('REVIEW_JOURNAL_ITEM_BINDING_LIMIT')
    for iid,b in journal.get('item_bindings',{}).items():
        if (not isinstance(iid,str) or not isinstance(b,dict) or
            not isinstance(b.get('source_locator'),str) or
            not isinstance(b.get('source_sha256'),str) or
            not isinstance(b.get('source_text_sha256'),str)):
            raise LiveStop('REVIEW_JOURNAL_ITEM_BINDING_INVALID')
    for r in journal['records']+journal['history']:
        if (not isinstance(r,dict) or not isinstance(r.get('fragment_key'),str) or
            not isinstance(r.get('source_locator'),str) or
            not isinstance(r.get('source_sha256'),str) or
            not isinstance(r.get('fragment'),str) or
            type(r.get('line')) is not int or r['line'] < 1 or
            r.get('decision') not in ('INDEX','DEFER','STRUCTURAL_ONLY')):
            raise LiveStop('REVIEW_JOURNAL_RECORD_INVALID')
        if r['decision']=='INDEX' and not isinstance(r.get('item_id'),str):
            raise LiveStop('REVIEW_JOURNAL_INDEX_ID_INVALID')
        if r['decision']!='INDEX' and not isinstance(r.get('reason'),str):
            raise LiveStop('REVIEW_JOURNAL_REASON_INVALID')
    for r in journal['records']:
        if r['fragment_key'] in keys:
            raise LiveStop('REVIEW_JOURNAL_DUPLICATE_ACTIVE_KEY')
        keys.add(r['fragment_key'])
    return copy.deepcopy(journal)


def workspace_with_review_journal(stage, journal):
    """The existing JS-compatible workspace carries integrity-bound review hints."""
    ws=workspace_from_state(stage)
    j=copy.deepcopy(journal)
    j['project_key']=stage['project_key']
    j['stage_sha256']=ws['stage_sha256']
    ws['source_review_journal']=j
    ws['source_review_journal_sha256']=_digest(j)
    return ws


def _source_map(audit):
    return {r['fragment_key']:(src,r) for src in audit['sources'] for r in src['fragments']}


def _witness(node, fragment):
    if not isinstance(node,dict) or node.get('active') is not True or node.get('source_text')!=fragment:
        return False
    return any(quote['quote'] in fragment or (fragment in quote['quote'] and len(quote['quote']) <= 2*len(fragment))
        for values in node.get('facets',{}).values() for quote in values)


def _ghost_for_receipt(receipt, state, source_index):
    bound=source_index.get(receipt['fragment_key'])
    if not bound: return None
    src,row=bound
    if (receipt['source_locator']!=src['source_locator'] or
        receipt['source_sha256']!=src['source_sha256'] or
        receipt['fragment']!=row['fragment'] or receipt['line']!=row['line']):
        raise LiveStop('REVIEW_JOURNAL_SOURCE_IDENTITY_MISMATCH')
    if receipt['decision']!='INDEX': return None
    node=state['items'].get(receipt['item_id'])
    if not _witness(node, row['fragment']): return None
    return {'item_id':receipt['item_id'], 'operation':'UPSERT',
        'kind':node['kind'],'design_state':node['design_state'],
        'source_text':node['source_text'], 'source_ref':src['source_locator'],
        'facets':node['facets']}


def reconcile_review_round(state, design_output, documents, prior_journal):
    """Return (intake_ready, summary, source_audit, updated_journal, next_work).

    The caller must read actual SOURCE bytes first. All transformations are
    in memory and output is written only after normal design intake succeeds.
    """
    _validated_state(state)
    if not isinstance(design_output,dict) or not isinstance(design_output.get('items'),list):
        raise LiveStop('REVIEW_ROUND_DESIGN_OUTPUT_REQUIRED')
    if not isinstance(prior_journal,dict) or prior_journal.get('project_key')!=state['project_key']:
        raise LiveStop('REVIEW_ROUND_JOURNAL_PROJECT_MISMATCH')
    # Audit source text BEFORE reusing a past receipt. Never use a bare tag or
    # a previous workspace digest as proof that the source is still current.
    current_audit=audit_source_documents(design_output,documents)
    source_index=_source_map(current_audit)
    source_by_locator={x['source_locator']:x for x in current_audit['sources']}
    old_records={r['fragment_key']:copy.deepcopy(r) for r in prior_journal['records']}
    working=copy.deepcopy(design_output)
    incoming={x.get('item_id') for x in working['items'] if isinstance(x,dict)}
    valid_prior={}
    invalidated_keys=[]
    stale_keys=[]
    ghosts=[]
    for key,r in old_records.items():
        src=source_by_locator.get(r['source_locator'])
        if not src: continue # Other sources remain in the portable journal.
        if src['source_sha256']!=r['source_sha256']:
            stale_keys.append(key)
            continue
        if key not in source_index:
            # If the same source hash is present, the key MUST be present.
            raise LiveStop('REVIEW_JOURNAL_KEY_NOT_FOUND_IN_UNCHANGED_SOURCE')
        valid_prior[key]=r
        if r['decision']=='INDEX':
            if r['item_id'] in incoming: continue # DS90 is explicitly editing that item.
            g=_ghost_for_receipt(r,state,source_index)
            if g is not None:
                ghosts.append(g)
                incoming.add(r['item_id'])
            else: invalidated_keys.append(key)
    # Previously authored ordinary design items must also retain their exact
    # SOURCE binding, or resuming a partial design output would falsely show
    # already-tagged source fragments as new omissions. Never guess a missing
    # legacy binding by scanning arbitrary mounted sources.
    item_bindings=copy.deepcopy(prior_journal.get('item_bindings',{}))
    # Fail closed when exact SOURCE bytes changed but old candidate tags are
    # still active. A separate review warning cannot prevent PROJECT_SEARCH
    # from returning those old stage tags. DS90 must explicitly rebind its
    # item to current SOURCE or RETIRE it, never let stale tags look current.
    input_units={x.get('item_id'):x for x in design_output['items'] if isinstance(x,dict)}
    for iid,b in sorted(item_bindings.items()):
        src=source_by_locator.get(b['source_locator'])
        if (src and src['source_sha256']!=b['source_sha256'] and iid in state['items']
            and iid not in input_units):
            raise LiveStop('REVIEW_ROUND_STALE_ACTIVE_TAG_REQUIRES_ITEM_REVIEW:'+iid)
    for iid,b in sorted(item_bindings.items()):
        if iid in incoming: continue
        src=source_by_locator.get(b['source_locator'])
        node=state['items'].get(iid)
        if not src or src['source_sha256']!=b['source_sha256'] or not node:
            continue
        if hashlib.sha256(node['source_text'].encode()).hexdigest()!=b['source_text_sha256']:
            continue
        if node['source_text'] not in documents[b['source_locator']].decode('utf8'):
            continue
        if not any(quote['quote'] in node['source_text'] for values in node['facets'].values()
                   for quote in values):
            continue
        ghosts.append({'item_id':iid,'operation':'UPSERT','kind':node['kind'],
                       'design_state':node['design_state'],'source_text':node['source_text'],
                       'source_ref':b['source_locator'],'facets':node['facets']})
        incoming.add(iid)
    # Reusing an identical previous decision is a NOOP, not a duplicate record.
    reviews=working.get('source_review',[])
    if not isinstance(reviews,list):raise LiveStop('REVIEW_ROUND_REVIEWS_INVALID')
    already_seen=set()
    fresh_reviews=[]
    replay=0
    for r in reviews:
        if not isinstance(r,dict): raise LiveStop('REVIEW_ROUND_REVIEW_INVALID')
        k=r.get('fragment_key')
        if k is None:
            quote=r.get('quote');ref=r.get('source_ref')
            matches=[key for key,(s,f) in source_index.items() if quote==f['fragment']
                and (ref is None or ref==s['source_locator'])]
            if len(matches)==1:k=matches[0]
        if isinstance(k,str) and k in already_seen: raise LiveStop('REVIEW_ROUND_DUPLICATE_DECISION')
        already_seen.add(k)
        old=valid_prior.get(k)
        if old and r.get('decision')==old['decision']:
            # No silent loss of a changed reason/tag payload. INDEX is retried
            # only with original evidence and the same stable item identity.
            if r['decision'] in ('DEFER','STRUCTURAL_ONLY') and r.get('reason')==old.get('reason'):
                id_fields=({'fragment_key'} if 'fragment_key' in r else
                           {'quote','source_ref'} if 'source_ref' in r else {'quote'})
                if set(r)!=id_fields|{'decision','reason'}:
                    raise LiveStop('SOURCE_REVIEW_NONINDEX_FIELDS_INVALID')
                replay+=1;continue
            if r['decision']=='INDEX' and r.get('item_id')==old.get('item_id'):
                ghost=_ghost_for_receipt(old,state,source_index)
                if ghost is None:
                    raise LiveStop('REVIEW_ROUND_INDEX_REPLAY_NO_LONGER_VALID')
                # An item ID is not an idempotency key for a changed decision.
                # Enforce the same review input shape and normalize the effective
                # facet evidence before deciding that a replay is a NOOP.
                id_fields=({'fragment_key'} if 'fragment_key' in r else
                           {'quote','source_ref'} if 'source_ref' in r else {'quote'})
                if set(r)!=id_fields|{'decision','item_id','kind','design_state','tag_proposals'}:
                    raise LiveStop('SOURCE_REVIEW_INDEX_FIELDS_INVALID')
                proposed,_=normalize_design_output({'items':[{
                    'item_id':r['item_id'],'operation':'UPSERT',
                    'kind':r.get('kind'),'design_state':r.get('design_state'),
                    'source_text':ghost['source_text'],'tag_proposals':r['tag_proposals']}]})
                unit=proposed['items'][0]
                if any(unit[field]!=ghost[field] for field in ('kind','design_state','facets')):
                    raise LiveStop('REVIEW_ROUND_INDEX_REQUIRES_EXPLICIT_ITEM_EDIT_OR_RETIRE')
                replay+=1;continue
        if old and old['decision']=='INDEX' and _ghost_for_receipt(old,state,source_index) is not None:
            raise LiveStop('REVIEW_ROUND_INDEX_REQUIRES_EXPLICIT_ITEM_EDIT_OR_RETIRE')
        fresh_reviews.append(r)
    working['source_review']=fresh_reviews
    # Existing v0434 source-bound review is the only mechanism that can add
    # design items. Its quote and SOURCE verification remain authoritative.
    working['items'].extend(ghosts)
    updated,summary,after=incorporate_source_reviews(working,documents)
    for d in summary['decisions']:
        if d['decision']=='INDEX' and (d['item_id'] in state['items'] or
            d['item_id'] in state['retired']):
            raise LiveStop('REVIEW_ROUND_INDEX_ID_ALREADY_USED_IN_STAGE')
    new_records=copy.deepcopy(old_records)
    history=copy.deepcopy(prior_journal.get('history',[]))
    by_key=_source_map(after)
    for d in summary['decisions']:
        key=d['fragment_key']
        src,row=by_key[key]
        rec={'fragment_key':key,'source_locator':src['source_locator'],
             'source_sha256':src['source_sha256'], 'fragment':row['fragment'],
             'line':row['line'],'decision':d['decision']}
        if d['decision']=='INDEX':rec['item_id']=d['item_id']
        else:rec['reason']=d['reason']
        if key in new_records and new_records[key]!=rec:
            if len(history)>=MAX_RECORDS:raise LiveStop('REVIEW_ROUND_HISTORY_LIMIT')
            history.append(new_records[key])
        new_records[key]=rec
    if len(new_records)>MAX_RECORDS:raise LiveStop('REVIEW_ROUND_JOURNAL_LIMIT')
    # Bind every SOURCE-evidenced item on this round, including the ones
    # sourced via v0434 INDEX. Later rounds can re-audit them without resending
    # the same text, tags, or locator. Ambiguous source text is never guessed.
    for unit in updated['items']:
        iid=unit['item_id']
        if unit.get('operation','UPSERT')=='RETIRE':
            item_bindings.pop(iid,None)
            continue
        text=unit['source_text']
        ref=unit.get('source_ref')
        matches=[loc for loc,raw in documents.items() if
                 (ref is None or loc==ref) and text in raw.decode('utf8')]
        if len(matches)!=1:
            raise LiveStop('REVIEW_ROUND_SOURCE_ITEM_BINDING_AMBIGUOUS_OR_MISSING:'+iid)
        loc=matches[0]
        item_bindings[iid]={'source_locator':loc,
           'source_sha256':source_by_locator[loc]['source_sha256'],
           'source_text_sha256':hashlib.sha256(text.encode('utf8')).hexdigest()}
    journal={'schema_version':SCHEMA,'project_key':state['project_key'],
             'records':[new_records[k] for k in sorted(new_records)],
             'history':history,'item_bindings':item_bindings,
             'semantic_completeness_proved':False,'db_mutated':False}
    # These receipts are valid only if current SHA and status still match;
    # source revisions and explicit item edits are reported, never conflated.
    after_index=_source_map(after)
    current_deferred={}
    current_structural={}
    for r in journal['records']:
        a=after_index.get(r['fragment_key'])
        if not a:continue
        s,f=a
        if s['source_sha256']!=r['source_sha256']:continue
        if r['decision']=='DEFER':current_deferred[r['fragment_key']]=r
        if r['decision']=='STRUCTURAL_ONLY':current_structural[r['fragment_key']]=r
    next_units=[]
    for s in after['sources']:
        for f in s['fragments']:
            if f['status']=='LOCAL_TAG_WITNESS_PRESENT':continue
            key=f['fragment_key']
            if key in current_deferred or key in current_structural:continue
            next_units.append({'fragment_key':key,'source_locator':s['source_locator'],
                'source_sha256':s['source_sha256'],'line':f['line'],
                'fragment':f['fragment'],'status':f['status'],
                'review_action':('EDIT_EXISTING_ITEM' if f['status']=='EXTRACTED_BUT_TAG_UNWITNESSED'
                                 else 'DS90_DECIDE_INDEX_DEFER_OR_STRUCTURAL_ONLY')})
    next_work={'schema_version':NEXT_SCHEMA, 'source_count':len(after['sources']),
        'pending_total':len(next_units), 'returned_count':min(len(next_units),MAX_NEXT),
        'has_more':len(next_units)>MAX_NEXT,
        'next_unreviewed':next_units[:MAX_NEXT],
        'retained_deferred':len(current_deferred),
        'retained_structural_declarations':len(current_structural),
        'stale_decisions_on_revised_sources':len(stale_keys),
        'invalidated_prior_index_receipts':len(invalidated_keys),
        'decision':'REVIEW_REQUIRED', 'semantic_completeness_proved':False,
        'source_currentness_proved':False,'db_mutated':False,
        'note':'Lexical queue only; DS90 selects semantic decisions. Zero pending is NOT semantic PASS.'}
    summary.update({'prior_decisions_considered':len(valid_prior),
        'identical_decisions_replayed_noop':replay,
        'journal_records':len(new_records),
        'stale_decisions_on_revised_sources':len(stale_keys),
        'invalidated_prior_index_receipts':len(invalidated_keys),
        'pending_review_queue':len(next_units),
        'review_deferred_retained':len(current_deferred),
        'review_structural_retained':len(current_structural),
        'semantic_completeness_proved':False,'decision':'REVIEW_REQUIRED'})
    return updated,summary,after,journal,next_work
