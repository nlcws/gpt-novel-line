#!/usr/bin/env python3
"""v0434: Source-bound DS90 semantic-review decisions, within existing design intake.

No machine semantic inference. A DS90 decision to index a missing source fragment
becomes a normal evidenced design item, reusing the existing facet validator and
v0426 event state. Other decisions remain explicitly visible for later review.
"""
from __future__ import annotations

import copy
from ds90_design_live_state import LiveStop, _word
from ds90_design_source_coverage import audit_source_documents

SCHEMA = 'DS90_DESIGN_SOURCE_REVIEW_RECONCILIATION_v001'
MAX_REVIEWS = 12000


def incorporate_source_reviews(design_result, documents):
    """Return augmented design output and review summary. Never changes SOURCE/DB.

    Input ``source_review`` is optional and on the SAME ordinary design-output
    object, not a user-facing operation or externally maintained ledger.
    Each decision targets a SHA-bound fragment_key from the exact source audit.
    """
    if not isinstance(design_result, dict):
        raise LiveStop('SOURCE_REVIEW_DESIGN_OUTPUT_REQUIRED')
    reviews = design_result.get('source_review', [])
    if not isinstance(reviews, list) or len(reviews) > MAX_REVIEWS:
        raise LiveStop('SOURCE_REVIEW_INVALID_LIST')
    result = copy.deepcopy(design_result)
    result.pop('source_review', None)
    before = audit_source_documents(result, documents)
    source_by_key = {}
    for src in before['sources']:
        for row in src['fragments']:
            key = row['fragment_key']
            if key in source_by_key:
                raise LiveStop('SOURCE_REVIEW_FRAGMENT_KEY_COLLISION')
            source_by_key[key] = (src, row)
    existing_ids = {x.get('item_id') for x in result['items'] if isinstance(x, dict)}
    seen = set()
    decisions = []
    additions = []
    for item in reviews:
        if not isinstance(item, dict):
            raise LiveStop('SOURCE_REVIEW_RECORD_INVALID')
        id_fields = {'fragment_key'} if 'fragment_key' in item else (
            {'quote', 'source_ref'} if 'source_ref' in item else {'quote'})
        if ('fragment_key' in item and ('quote' in item or 'source_ref' in item)) or not id_fields <= set(item):
            raise LiveStop('SOURCE_REVIEW_BINDING_FIELDS_INVALID')
        if 'fragment_key' in item:
            key = item['fragment_key']
            if not isinstance(key, str) or key not in source_by_key:
                raise LiveStop('SOURCE_REVIEW_STALE_OR_UNKNOWN_FRAGMENT')
            src, row = source_by_key[key]
            binding_mode = 'AUDIT_FRAGMENT_KEY'
        else:
            quote = item.get('quote')
            ref = item.get('source_ref')
            if not isinstance(quote, str) or not quote.strip() or len(quote) > 12000:
                raise LiveStop('SOURCE_REVIEW_EXACT_QUOTE_REQUIRED')
            if ref is not None and (not isinstance(ref, str) or ref not in documents):
                raise LiveStop('SOURCE_REVIEW_UNKNOWN_SOURCE_REF')
            matches = [(s, f) for s, f in source_by_key.values()
                       if f['fragment'] == quote and (ref is None or s['source_locator'] == ref)]
            if not matches:
                raise LiveStop('SOURCE_REVIEW_QUOTE_NOT_FOUND_IN_SOURCE')
            if len(matches) > 1:
                raise LiveStop('SOURCE_REVIEW_QUOTE_AMBIGUOUS_NEEDS_FRAGMENT_KEY')
            src, row = matches[0]
            key = row['fragment_key']
            binding_mode = 'VERBATIM_FRAGMENT_QUOTE'
        if key in seen:
            raise LiveStop('SOURCE_REVIEW_DUPLICATE_FRAGMENT')
        seen.add(key)
        if row['status'] == 'LOCAL_TAG_WITNESS_PRESENT':
            raise LiveStop('SOURCE_REVIEW_ALREADY_TAGGED')
        action = item.get('decision')
        if action == 'INDEX':
            if row['status'] != 'UNINDEXED_SOURCE_FRAGMENT':
                raise LiveStop('SOURCE_REVIEW_EXISTING_ITEM_MUST_BE_EDITED')
            if set(item) != id_fields | {'decision', 'item_id', 'kind', 'design_state', 'tag_proposals'}:
                raise LiveStop('SOURCE_REVIEW_INDEX_FIELDS_INVALID')
            iid = item.get('item_id')
            if not _word(iid, length=200) or iid in existing_ids:
                raise LiveStop('SOURCE_REVIEW_ITEM_ID_INVALID_OR_COLLIDES')
            existing_ids.add(iid)
            # DS90 decides all semantic tags. This layer only reuses verified
            # source fragments, locator and the legacy exact-quote requirements.
            additions.append({'item_id':iid,'operation':'UPSERT', 'kind':item.get('kind'),
                'design_state':item.get('design_state'), 'source_text':row['fragment'],
                'source_ref':src['source_locator'], 'tag_proposals':item.get('tag_proposals')})
            review_state='CANDIDATE_INDEX_REQUESTED_VERIFIED_BY_NORMAL_INTAKE'
        elif action in ('DEFER', 'STRUCTURAL_ONLY'):
            if set(item) != id_fields | {'decision', 'reason'}:
                raise LiveStop('SOURCE_REVIEW_NONINDEX_FIELDS_INVALID')
            reason = item.get('reason')
            if not isinstance(reason, str) or not reason.strip() or len(reason)>800:
                raise LiveStop('SOURCE_REVIEW_REASON_REQUIRED')
            review_state=('UNRESOLVED_RETAINED' if action=='DEFER'
                          else 'DS90_DECLARED_STRUCTURAL_NOT_SEMANTICALLY_PROVED')
        else:
            raise LiveStop('SOURCE_REVIEW_ACTION_INVALID')
        decisions.append({'fragment_key':key, 'source_locator':src['source_locator'],
                          'source_sha256':src['source_sha256'], 'line':row['line'],
                          'source_status_before':row['status'], 'decision':action, 'binding_mode':binding_mode,
                          'review_state':review_state, 'item_id':item.get('item_id'),
                          'reason':item.get('reason')})
    result['items'].extend(additions)
    # The existing semantic/evidence validator is the authority for additions.
    # Re-checking the whole augmented result also ensures no fabricated quote.
    after = audit_source_documents(result, documents) if additions else before
    indexed_keys = {x['fragment_key'] for src in after['sources'] for x in src['fragments']
                    if x['status']=='LOCAL_TAG_WITNESS_PRESENT'}
    for decision in decisions:
        if decision['decision']=='INDEX' and decision['fragment_key'] not in indexed_keys:
            raise LiveStop('SOURCE_REVIEW_INDEX_NOT_LOCALLY_WITNESSED')
    after_uncovered = [row['fragment_key'] for src in after['sources'] for row in src['fragments']
                       if row['status']!='LOCAL_TAG_WITNESS_PRESENT']
    noindex = {d['fragment_key'] for d in decisions if d['decision']!='INDEX'}
    # A declared omission review is not a semantic proof, even if no
    # mechanical gaps are left. Do not invent a PASS state.
    summary = {
        'schema_version':SCHEMA, 'source_count':before['sources_read'],
        'review_decisions':len(decisions), 'source_items_added':len(additions),
        'deferred':sum(d['decision']=='DEFER' for d in decisions),
        'structural_declared':sum(d['decision']=='STRUCTURAL_ONLY' for d in decisions),
        'unreviewed_fragments':len(set(after_uncovered)-noindex),
        'reviewed_but_unindexed_fragments':len(set(after_uncovered)&noindex),
        'source_fragment_count':sum(x['fragments_examined'] for x in after['sources']),
        'decision':'REVIEW_REQUIRED',
        'semantic_completeness_proved':False, 'source_currentness_proved':False,
        'pkdb_mutated':False, 'canon_adoption_proved':False,
        'decisions':decisions,
    }
    return result, summary, after
