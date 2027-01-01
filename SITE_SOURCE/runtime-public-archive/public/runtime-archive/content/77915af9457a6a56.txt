#!/usr/bin/env python3
"""v0432: Compact DS90-authored semantic tag input -> existing facets.

This is *not* a semantic NLP extractor. DS90 itself decides each axis/value
based on actually read source; this adapter eliminates redundant nested JSON and
repeated quotes only when the exact value is literally present in that source.
All work remains candidate-only and goes through v0426 proven facet validation.
"""
from __future__ import annotations

import copy
from ds90_design_live_state import _word, _evidenced_facets, LiveStop, MAX_FACET_VALUES


def normalize_design_output(result):
    """Returns deep-copied legacy-compatible output and authoring diagnostics.

    The exact same normalized result must be used for the state update and
    v0431 evidence audit; a mechanical tag proposal is not semantic proof.
    """
    if not isinstance(result, dict) or not isinstance(result.get('items'), list):
        raise LiveStop('COMPACT_DESIGN_OUTPUT_REQUIRED')
    normalized = copy.deepcopy(result)
    compact_units = 0
    implicit_quotes = 0
    explicit_quotes = 0
    for i, unit in enumerate(normalized['items']):
        if not isinstance(unit, dict):
            raise LiveStop('COMPACT_DESIGN_ITEM_INVALID')
        item_id = unit.get('item_id', f'INDEX:{i}')
        present = 'tag_proposals' in unit
        if not present:
            continue
        if unit.get('operation', 'UPSERT') != 'UPSERT':
            raise LiveStop('COMPACT_TAGS_CANNOT_APPEAR_ON_RETIRE:' + str(item_id))
        if 'facets' in unit:
            raise LiveStop('COMPACT_AND_LEGACY_FACETS_EXCLUSIVE:' + str(item_id))
        tags = unit.pop('tag_proposals')
        if not isinstance(tags, list) or not 0 < len(tags) <= MAX_FACET_VALUES:
            raise LiveStop('COMPACT_TAG_PROPOSALS_REQUIRED:' + str(item_id))
        text = unit.get('source_text')
        if not isinstance(text, str) or not text.strip():
            raise LiveStop('COMPACT_SOURCE_TEXT_REQUIRED:' + str(item_id))
        grouped = {}
        seen = set()
        for proposal in tags:
            if isinstance(proposal, str):
                term, quote = proposal, None
            elif isinstance(proposal, dict) and set(proposal) in ({'term'}, {'term', 'quote'}):
                term, quote = proposal.get('term'), proposal.get('quote')
                if 'quote' in proposal and not isinstance(quote, str):
                    raise LiveStop('COMPACT_EXPLICIT_QUOTE_INVALID:' + str(item_id))
            else:
                raise LiveStop('COMPACT_PROPOSAL_FORMAT_INVALID:' + str(item_id))
            if not isinstance(term, str) or term.count(':') != 1:
                raise LiveStop('COMPACT_TAG_AXIS_VALUE_REQUIRED:' + str(item_id))
            axis, value = term.split(':', 1)
            if not _word(axis, length=48) or not _word(value, length=90):
                raise LiveStop('COMPACT_TAG_COMPONENT_INVALID:' + str(item_id))
            if term in seen:
                raise LiveStop('COMPACT_TAG_DUPLICATE:' + str(item_id))
            seen.add(term)
            if quote is None:
                # No model inference. The exact asserted value must be present
                # in the same item source, never found in another item/pack.
                if value not in text:
                    raise LiveStop('COMPACT_EXPLICIT_QUOTE_REQUIRED:' + str(item_id) + ':' + term)
                quote = value
                implicit_quotes += 1
            else:
                if not isinstance(quote, str) or not quote.strip() or quote not in text:
                    raise LiveStop('COMPACT_QUOTE_NOT_IN_SOURCE:' + str(item_id) + ':' + term)
                explicit_quotes += 1
            grouped.setdefault(axis, []).append({'value': value, 'quote': quote})
        unit['facets'] = grouped
        # Reuse existing semantic boundary/field/count checks. We do not
        # weaken the canonical v0426 tag projection or v0430 event engine.
        _evidenced_facets(unit)
        compact_units += 1
    return normalized, {
        'schema_version': 'DS90_COMPACT_TAG_AUTHORING_AUDIT_v001',
        'compact_authoring_units': compact_units,
        'implicit_exact_quote_reuses': implicit_quotes,
        'explicit_quotes_preserved': explicit_quotes,
        'all_facet_axes_selected_by': 'DS90_NOT_MACHINE',
        'mechanical_semantic_completeness_proved': False,
        'db_mutated': False,
    }
