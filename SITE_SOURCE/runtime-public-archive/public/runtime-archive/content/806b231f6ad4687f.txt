#!/usr/bin/env python3
"""v0430: Turn an already-authored DS90 design result into candidate state updates.

No separate manual event IDs/revision counters. Source-grounded facet *selection*
is still DS90's design judgment; this adapter is not a free-text semantic model.
The v0426 event engine remains the single owner of state/tag semantics.
"""
from __future__ import annotations

import copy
import hashlib
import json
from ds90_compact_tag_authoring import normalize_design_output
from ds90_design_live_state import (
    _validated_state, _evidenced_facets, _word, apply_change, LiveStop,
)

SCHEMA = 'DS90_DESIGN_OUTPUT_v001'
MAX_UNITS = 5000


def _digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True, ensure_ascii=False,
               separators=(',', ':')).encode('utf-8')).hexdigest()


def apply_design_output(state, result, *, allow_empty=False):
    """Convert a partial, grounded design result into the v0426 event engine.

    Missing items are NEVER inferred to be deleted. Retirement must be an
    explicit RETIRE unit. No canon promotion or implicit PKDB source placement.
    Returns (updated_state, audit_entries, intake_summary), atomically in memory.
    """
    _validated_state(state)
    if not isinstance(result, dict) or result.get('schema_version') != SCHEMA:
        raise LiveStop('DESIGN_OUTPUT_SCHEMA_INVALID')
    if result.get('project_key') != state['project_key']:
        raise LiveStop('DESIGN_OUTPUT_PROJECT_MISMATCH')
    result, tag_authoring = normalize_design_output(result)
    units = result.get('items')
    if not isinstance(units, list) or (not units and not allow_empty) or len(units) > MAX_UNITS:
        raise LiveStop('DESIGN_OUTPUT_ITEMS_REQUIRED')
    seen = set()
    current = copy.deepcopy(state)
    audits = []
    skipped = []
    for unit in units:
        if not isinstance(unit, dict):
            raise LiveStop('DESIGN_OUTPUT_ITEM_INVALID')
        iid = unit.get('item_id')
        if not _word(iid, length=200) or iid in seen:
            raise LiveStop('DESIGN_OUTPUT_ITEM_ID_INVALID_OR_DUPLICATE')
        seen.add(iid)
        op = unit.get('operation', 'UPSERT')
        if op not in ('UPSERT', 'RETIRE'):
            raise LiveStop('DESIGN_OUTPUT_OPERATION_INVALID:' + iid)
        if op == 'UPSERT':
            kind = unit.get('kind')
            dstate = unit.get('design_state')
            if not _word(kind, length=60) or dstate not in ('CANDIDATE', 'HOLD', 'PROPOSED'):
                raise LiveStop('DESIGN_OUTPUT_UNAUTHORIZED_STATE_OR_KIND:' + iid)
            canonical, terms = _evidenced_facets(unit)
            active = current['items'].get(iid)
            if active is not None and (active['kind'] == kind and active['design_state'] == dstate
                and active['source_text'] == unit['source_text'] and active['facets'] == canonical):
                skipped.append(iid)
                continue
            payload = {'operation': 'UPSERT', 'kind': kind, 'design_state': dstate,
                       'source_text': unit['source_text'], 'facets': canonical}
        else:
            if unit.get('kind') is not None or unit.get('design_state') is not None or unit.get('facets') is not None:
                raise LiveStop('DESIGN_OUTPUT_RETIRE_MUST_NOT_ADD_FACTS:' + iid)
            reason = unit.get('source_text')
            if not isinstance(reason, str) or not reason.strip() or len(reason.encode('utf-8')) > 200000:
                raise LiveStop('DESIGN_OUTPUT_RETIRE_REASON_REQUIRED:' + iid)
            # An exact duplicate retirement is harmless; changed reason after
            # retirement must be a distinct, explicitly reviewed operation.
            if iid in current['retired']:
                if current['retired'][iid]['reason'] == reason:
                    skipped.append(iid)
                    continue
                raise LiveStop('DESIGN_OUTPUT_RETIRED_REASON_CONFLICT:' + iid)
            payload = {'operation': 'RETIRE', 'source_text': reason}
        event = {
            'schema_version': 'DS90_DESIGN_CHANGE_EVENT_v001',
            'project_key': current['project_key'],
            'base_revision': current['revision'],
            'item_id': iid,
            'event_id': 'AUTO-' + _digest({'project_key': current['project_key'],
                 'item_id': iid, 'base_revision': current['revision'], **payload})[:48],
            **payload,
        }
        current, audit = apply_change(current, event)
        audits.append(audit)
    return current, audits, {
        'schema_version': SCHEMA, 'input_units': len(units),
        'changed_units': len(audits), 'unchanged_units': len(skipped),
        'unchanged_item_ids': skipped, 'revision': current['revision'],
        'omitted_items_retired': False, 'auto_generated_event_ids': True,
        'semantic_facets_selected_by': 'DS90_DESIGN_JUDGMENT',
        'tag_authoring': tag_authoring,
        'db_mutated': False, 'canon_adoption_proved': False,
    }
