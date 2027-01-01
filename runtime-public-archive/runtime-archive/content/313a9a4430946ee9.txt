#!/usr/bin/env python3
"""v0433: source-bound design omission audit for ordinary DS90 intake.

Given exact current shelf bytes, distinguish a source fact missing from all
DS90 design items from a fact in a design item but without a local tag witness.
This is advisory lexical evidence, never a semantic/canon completeness proof.
"""
from __future__ import annotations

import hashlib
import re
from ds90_design_live_state import LiveStop
from ds90_compact_tag_authoring import normalize_design_output

SCHEMA = 'DS90_DESIGN_SOURCE_COVERAGE_AUDIT_v001'
MAX_SOURCES = 24
MAX_FRAGMENTS_PER_SOURCE = 12000
# Do not discard facts for "unimportance"; filtering only removes structural
# whitespace and list prefixes, while any substantive short fragments remain.
FRAGMENT_DELIMITER = re.compile(r'[。！？；;]')
MARKUP_PREFIX = re.compile(r'^\s*(?:[-*+]\s+|#{1,6}\s+|\d+[.)]\s+|\|\s*)')


def _source_fragments(text):
    count = 0
    for lineno, line in enumerate(text.splitlines(), 1):
        for frag in FRAGMENT_DELIMITER.split(line):
            fragment = MARKUP_PREFIX.sub('', frag).strip().strip('`*_\t |')
            if not fragment:
                continue
            count += 1
            if count > MAX_FRAGMENTS_PER_SOURCE:
                raise LiveStop('SOURCE_COVERAGE_FRAGMENT_LIMIT')
            yield lineno, fragment


def audit_source_documents(design_result, documents):
    """Read-only audit.

    documents: {current-shelf-relative-locator: exact-source-bytes}, read and
    validated independently by the caller's existing shelf_bytes gateway.
    source_ref on UPSERT items is optional if only one document contains the
    exact source_text; ambiguous matches STOP instead of silently binding.
    """
    if not isinstance(documents, dict) or not documents or len(documents) > MAX_SOURCES:
        raise LiveStop('SOURCE_COVERAGE_DOCUMENTS_REQUIRED_OR_OVER_LIMIT')
    if not isinstance(design_result, dict):
        raise LiveStop('SOURCE_COVERAGE_DESIGN_OUTPUT_REQUIRED')
    normalized, _ = normalize_design_output(design_result)
    verified_sources = {}
    for locator, data in documents.items():
        if not isinstance(locator, str) or not locator or not isinstance(data, bytes) or len(data) > 12_000_000:
            raise LiveStop('SOURCE_COVERAGE_DOCUMENT_INVALID')
        try:
            body = data.decode('utf-8')
        except UnicodeDecodeError:
            raise LiveStop('SOURCE_COVERAGE_SOURCE_NOT_UTF8:' + locator)
        verified_sources[locator] = {'body': body, 'sha256': hashlib.sha256(data).hexdigest()}
    expected_hashes = design_result.get('source_sha256_by_locator')
    if expected_hashes is not None:
        if not isinstance(expected_hashes, dict) or set(expected_hashes) != set(verified_sources):
            raise LiveStop('SOURCE_COVERAGE_EXPECTED_SHA_BINDING_INVALID')
        for locator, source in verified_sources.items():
            if expected_hashes[locator] != source['sha256']:
                raise LiveStop('SOURCE_COVERAGE_STALE_SOURCE_SHA:' + locator)
    binding = {locator: [] for locator in verified_sources}
    for unit in normalized['items']:
        if unit.get('operation', 'UPSERT') != 'UPSERT':
            continue
        iid = unit.get('item_id')
        text = unit.get('source_text')
        if not isinstance(text, str) or not text:
            raise LiveStop('SOURCE_COVERAGE_ITEM_TEXT_INVALID:' + str(iid))
        ref = unit.get('source_ref')
        if ref is not None and ref not in verified_sources:
            raise LiveStop('SOURCE_COVERAGE_UNKNOWN_SOURCE_REF:' + str(iid))
        matches = [loc for loc, source in verified_sources.items()
                   if (ref is None or loc == ref) and text in source['body']]
        if not matches:
            raise LiveStop('SOURCE_COVERAGE_ITEM_UNBOUND:' + str(iid))
        if len(matches) > 1:
            raise LiveStop('SOURCE_COVERAGE_AMBIGUOUS_ITEM_SOURCE:' + str(iid))
        binding[matches[0]].append(unit)

    results = []
    for locator, source in verified_sources.items():
        fragments = []
        # Preindex evidenced design fragments once: avoid source_fragments *
        # thousands_of_items scans when design packs become substantial.
        owners_by_fragment = {}
        for unit in binding[locator]:
            for _, evidence_fragment in _source_fragments(unit['source_text']):
                owners_by_fragment.setdefault(evidence_fragment, []).append(unit)
        for fragment_index, (lineno, fragment) in enumerate(_source_fragments(source['body'])):
            owners = owners_by_fragment.get(fragment, [])
            witnesses = []
            for unit in owners:
                for axis, values in unit['facets'].items():
                    for value in values:
                        quote = value['quote']
                        # A quote of a huge block cannot claim all its clauses;
                        # require local overlap and limit swallowing long text.
                        if quote in fragment or (fragment in quote and len(quote) <= len(fragment) * 2):
                            witnesses.append({'item_id': unit['item_id'], 'term': axis + ':' + value['value']})
            status = ('UNINDEXED_SOURCE_FRAGMENT' if not owners else
                      'EXTRACTED_BUT_TAG_UNWITNESSED' if not witnesses else
                      'LOCAL_TAG_WITNESS_PRESENT')
            fragment_key = hashlib.sha256(('\0'.join((locator, source['sha256'], str(fragment_index), str(lineno), fragment))).encode('utf-8')).hexdigest()[:32]
            fragments.append({'fragment_key': fragment_key, 'fragment_index': fragment_index, 'line': lineno, 'fragment': fragment,
                              'status': status,
                              'bound_item_ids': [u['item_id'] for u in owners],
                              'local_tag_witnesses': witnesses})
        missing = sum(x['status'] == 'UNINDEXED_SOURCE_FRAGMENT' for x in fragments)
        unwitnessed = sum(x['status'] == 'EXTRACTED_BUT_TAG_UNWITNESSED' for x in fragments)
        results.append({'source_locator': locator, 'source_sha256': source['sha256'],
                        'source_bytes': len(source['body'].encode('utf-8')),
                        'bound_design_items': len(binding[locator]),
                        'fragments_examined': len(fragments),
                        'unindexed_source_fragments': missing,
                        'extracted_but_tag_unwitnessed': unwitnessed,
                        'fragments': fragments})
    return {'schema_version': SCHEMA,
            'scope': 'EXACT_SHELF_BYTES_LEXICAL_OMISSION_HINTS_NOT_SEMANTIC_COMPLETENESS',
            'sources_read': len(results),
            'source_bytes_sha_verified_against_declared_sha': expected_hashes is not None,
            'source_access_proof': 'CALLER_SELECTED_SHELF_BYTES_READ; CURRENTNESS_REQUIRES_EXTERNAL_MOUNT_PROOF',
            'unindexed_source_fragments': sum(x['unindexed_source_fragments'] for x in results),
            'extracted_but_tag_unwitnessed': sum(x['extracted_but_tag_unwitnessed'] for x in results),
            'decision': 'REVIEW_REQUIRED',
            'why_not_pass': 'Even all local quotes do not prove semantic completeness or correctness',
            'tag_adoption_performed': False, 'db_mutated': False,
            'sources': results}
