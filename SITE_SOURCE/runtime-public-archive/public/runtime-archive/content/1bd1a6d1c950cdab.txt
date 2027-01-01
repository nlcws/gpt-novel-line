#!/usr/bin/env python3
"""DS90 design-time candidate tag state, updated at each design decision.

This is an INTERNAL staging operation, not a new search entry point or an
independent DB. It neither reads nor writes PKDB. The host/DS90 must provide
explicitly evidenced facets of the new design note; facts are not guessed.
"""
from __future__ import annotations

import copy
import hashlib
import json
import re

STATE_SCHEMA = 'DS90_DESIGN_LIVE_STATE_v001'
EVENT_SCHEMA = 'DS90_DESIGN_CHANGE_EVENT_v001'
PREVIEW_SCHEMA = 'DS90_DESIGN_LIVE_INDEX_PREVIEW_v001'
MAX_ITEMS = 5000
MAX_EVENTS = 10000
MAX_FACET_VALUES = 500
MAX_TEXT_BYTES = 200_000
HEX = re.compile(r'^[a-f0-9]{64}$')

class LiveStop(Exception):
    pass


def _stop(reason):
    raise LiveStop(reason)


def _json(obj):
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')


def _sha(obj):
    return hashlib.sha256(_json(obj)).hexdigest()


def _word(value, *, length=128):
    return (isinstance(value, str) and bool(value.strip()) and value == value.strip()
            and len(value) <= length and not any(ord(ch) < 32 for ch in value))


def new_state(project_key):
    if not _word(project_key, length=160):
        _stop('LIVE_PROJECT_KEY_REQUIRED')
    return {'schema_version': STATE_SCHEMA, 'project_key': project_key,
            'revision': 0, 'items': {}, 'retired': {}, 'history': [],
            'events': {}, 'db_mutated': False, 'canon_adoption_proved': False}


def _validated_state(state):
    if (not isinstance(state, dict) or state.get('schema_version') != STATE_SCHEMA
        or not _word(state.get('project_key'), length=160)
        or type(state.get('revision')) is not int or state['revision'] < 0
        or not isinstance(state.get('items'), dict)
        or not isinstance(state.get('retired'), dict)
        or not isinstance(state.get('events'), dict)
        or not isinstance(state.get('history'), list)
        or state.get('db_mutated') is not False
        or state.get('canon_adoption_proved') is not False):
        _stop('LIVE_STATE_SCHEMA_INVALID')
    if (len(state['items']) > MAX_ITEMS or len(state['events']) > MAX_EVENTS
        or len(state['history']) > MAX_EVENTS or len(state['retired']) > MAX_EVENTS):
        _stop('LIVE_STATE_LIMIT_EXCEEDED')
    if set(state['items']) & set(state['retired']):
        _stop('LIVE_ACTIVE_RETIRED_COLLISION')
    for item_id, node in state['items'].items():
        if (not _word(item_id, length=200) or not isinstance(node, dict)
            or node.get('item_id') != item_id or node.get('active') is not True
            or not isinstance(node.get('search_terms'), list)
            or not all(_word(t) for t in node['search_terms'])
            or len(node['search_terms']) != len(set(node['search_terms']))):
            _stop('LIVE_STATE_ITEM_INVALID:' + str(item_id))
        if (node.get('candidate_only') is not True or node.get('db_state') != 'UNCOMMITTED'
            or node.get('design_state') not in ('CANDIDATE', 'HOLD', 'PROPOSED')
            or not _word(node.get('kind'), length=60)):
            _stop('LIVE_STATE_AUTHORITY_INVALID:' + item_id)
        source_text = node.get('source_text')
        if (not isinstance(source_text, str) or
            not isinstance(node.get('source_text_sha256'), str) or
            hashlib.sha256(source_text.encode()).hexdigest() != node['source_text_sha256']):
            _stop('LIVE_STATE_SOURCE_HASH_INVALID:' + item_id)
        try:
            _, facet_terms = _evidenced_facets(node)
        except LiveStop:
            _stop('LIVE_STATE_FACET_PROOF_INVALID:' + item_id)
        expected = sorted(set(facet_terms + ['種別:' + node['kind'], '設計状態:' + node['design_state']]))
        if node['search_terms'] != expected:
            _stop('LIVE_STATE_TAG_PROJECTION_MISMATCH:' + item_id)
    return state


def _evidenced_facets(event):
    text = event.get('source_text')
    if not isinstance(text, str) or not text.strip() or len(text.encode('utf-8')) > MAX_TEXT_BYTES:
        _stop('LIVE_SOURCE_TEXT_INVALID')
    facets = event.get('facets')
    if not isinstance(facets, dict) or not facets:
        _stop('LIVE_FACETS_REQUIRED')
    if sum(len(v) if isinstance(v, list) else 0 for v in facets.values()) > MAX_FACET_VALUES:
        _stop('LIVE_FACET_LIMIT_EXCEEDED')
    canonical = {}
    terms = []
    for axis, entries in facets.items():
        if not _word(axis, length=48) or ':' in axis:
            _stop('LIVE_FACET_AXIS_INVALID')
        if not isinstance(entries, list) or not entries:
            _stop('LIVE_FACET_VALUES_INVALID:' + axis)
        values = []
        seen = set()
        for entry in entries:
            if not isinstance(entry, dict):
                _stop('LIVE_FACET_EVIDENCE_REQUIRED:' + axis)
            value, quote = entry.get('value'), entry.get('quote')
            if (not _word(value, length=90) or ':' in value
                or not isinstance(quote, str) or not quote.strip() or quote not in text):
                _stop('LIVE_FACET_QUOTE_UNVERIFIED:' + axis)
            tag = axis + ':' + value
            if not _word(tag) or value in seen:
                _stop('LIVE_FACET_DUPLICATE_OR_TOO_LONG:' + axis)
            seen.add(value)
            values.append({'value': value, 'quote': quote})
            terms.append(tag)
        canonical[axis] = values
    return canonical, terms


def apply_change(state, event):
    """Apply one event to a staged index; return (new_state, audit).

    Exact event replay is idempotent. Stale revision, changed replay payload,
    unsupported promotion to canon, or missing source quote STOP without writes.
    """
    _validated_state(state)
    if not isinstance(event, dict) or event.get('schema_version') != EVENT_SCHEMA:
        _stop('LIVE_EVENT_SCHEMA_INVALID')
    key, eid, item_id = event.get('project_key'), event.get('event_id'), event.get('item_id')
    if key != state['project_key']:
        _stop('LIVE_PROJECT_MISMATCH')
    if not _word(eid, length=160) or not _word(item_id, length=200):
        _stop('LIVE_EVENT_ID_INVALID')
    event_hash = _sha(event)
    if eid in state['events']:
        if state['events'][eid] != event_hash:
            _stop('LIVE_EVENT_ID_REUSED_WITH_DIFFERENT_PAYLOAD')
        return copy.deepcopy(state), {'decision': 'REPLAY_NOOP', 'event_id': eid,
                                       'state_revision': state['revision'], 'db_mutated': False}
    if type(event.get('base_revision')) is not int or event['base_revision'] != state['revision']:
        _stop('LIVE_STALE_BASE_REVISION')
    op = event.get('operation')
    if op not in ('UPSERT', 'RETIRE'):
        _stop('LIVE_OPERATION_INVALID')
    active = state['items'].get(item_id)
    if op == 'UPSERT':
        if item_id in state['retired']:
            _stop('LIVE_RETIRED_ID_REUSE_REQUIRES_NEW_ID')
        kind = event.get('kind')
        design_state = event.get('design_state')
        if not _word(kind, length=60):
            _stop('LIVE_KIND_REQUIRED')
        if design_state not in ('CANDIDATE', 'HOLD', 'PROPOSED'):
            _stop('LIVE_CANON_PROMOTION_NOT_AUTHORIZED')
        facets, derived = _evidenced_facets(event)
        tags = sorted(set(derived + ['種別:' + kind, '設計状態:' + design_state]))
        if not all(_word(t) for t in tags):
            _stop('LIVE_DERIVED_TAG_INVALID')
        if len(state['items']) >= MAX_ITEMS and active is None:
            _stop('LIVE_ITEM_LIMIT_EXCEEDED')
        source_text = event['source_text']
        next_item = {'item_id': item_id, 'kind': kind, 'design_state': design_state,
                     'source_text': source_text, 'source_text_sha256': hashlib.sha256(source_text.encode()).hexdigest(),
                     'facets': facets, 'search_terms': tags, 'active': True,
                     'candidate_only': True, 'db_state': 'UNCOMMITTED', 'last_event_id': eid}
        after = set(tags)
    else:
        if active is None:
            _stop('LIVE_RETIRE_REQUIRES_ACTIVE_ITEM')
        if event.get('design_state') is not None or event.get('facets') is not None:
            _stop('LIVE_RETIRE_CANNOT_CREATE_TAGS')
        reason = event.get('source_text')
        if not isinstance(reason, str) or not reason.strip() or len(reason.encode()) > MAX_TEXT_BYTES:
            _stop('LIVE_RETIRE_REASON_REQUIRED')
        next_item = None
        after = set()
    before = set(active['search_terms']) if active else set()
    updated = copy.deepcopy(state)
    rev = state['revision'] + 1
    if active:
        updated['history'].append({'item_id': item_id, 'superseded_at_revision': rev,
                                   'previous_item': copy.deepcopy(active)})
    if op == 'UPSERT':
        updated['items'][item_id] = next_item
    else:
        del updated['items'][item_id]
        updated['retired'][item_id] = {'retired_at_revision': rev,
                                      'retire_event_id': eid,
                                      'reason': event['source_text'],
                                      'last_item': copy.deepcopy(active)}
    updated['revision'] = rev
    updated['events'][eid] = event_hash
    audit = {'decision': 'STAGED_ONLY', 'event_id': eid, 'operation': op,
             'item_id': item_id, 'previous_revision': state['revision'],
             'state_revision': rev,
             'tags_added': sorted(after - before),
             'tags_deactivated': sorted(before - after),
             'tags_retained': sorted(before & after),
             'source_changed': bool(active and op == 'UPSERT' and
                                    active['source_text_sha256'] != next_item['source_text_sha256']),
             'db_mutated': False, 'canon_adoption_proved': False,
             'pkdb_sync_state': 'UNCOMMITTED_DESIGN_STAGE'}
    return updated, audit


def apply_changes(state, events):
    if not isinstance(events, list) or not events:
        _stop('LIVE_EVENTS_REQUIRED')
    updated = copy.deepcopy(state)
    audits = []
    for event in events:
        updated, audit = apply_change(updated, event)
        audits.append(audit)
    return updated, audits


def index_preview(state):
    """For existing PROJECT_SEARCH ingestion in a future verified adapter.

    Not a live DB search or a standalone search interface; currently a
    candidate-only staging view. Retired items are intentionally omitted.
    """
    _validated_state(state)
    return {'schema_version': PREVIEW_SCHEMA, 'project_key': state['project_key'],
            'revision': state['revision'], 'items': [
                {'item_id': k, 'search_terms': v['search_terms'],
                 'source_text_sha256': v['source_text_sha256'],
                 'candidate_only': True, 'source_materialized': False,
                 'db_state': 'UNCOMMITTED'}
                for k,v in sorted(state['items'].items())],
            'retired_item_count': len(state['retired']),
            'db_mutated': False, 'search_interface': 'PROJECT_SEARCH_ONLY',
            'live_host_connected': False,
            'retrieval_claim': 'STAGED_INDEX_NOT_A_PKDB_SEARCH_RESULT'}
