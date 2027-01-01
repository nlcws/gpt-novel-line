#!/usr/bin/env python3
"""v0431: Evidence coverage hints for DS90-authored design outputs.

No semantic tag invention: this *advisory* lexical audit finds text fragments
with no locally matching facet witness, plus explicitly labelled facet candidates.
The LLM designer, not this mechanical tool, decides the meaningful axes/values.
"""
from __future__ import annotations

import hashlib
import re

SCHEMA = 'DS90_DESIGN_TEXT_COVERAGE_AUDIT_v001'
SPLIT = re.compile(r'[\n。！？；;]')
LEADING = re.compile(r'^[\s\-\*\d.、:：()（）]+')
DECLARATION = re.compile(r'^\s*(?:[-*]\s*)?(?P<axis>[^:：\s]{1,20})[:：]\s*(?P<value>[^\n。！？；;]{1,100})')
EXPLICIT_AXES = {
    '主視点': '視点', '視点': '視点', '舞台': '舞台', '場所': '場所',
    '人物': '人物', '時間': '時間', '時系列': '時系列', '対象': '対象',
    '役割': '役割', '主題': '主題', '状況': '状況', '禁止': '禁止',
    '保留': '保留', '未確定': '未確定', '条件': '条件', '関係': '関係',
    '事件': '事件', '物品': '物品', '設備': '設備', '制度': '制度',
}


def _clauses(text):
    # This reports coverage *signals*, not a sentence/semantic parse.
    for fragment in SPLIT.split(text):
        fragment = LEADING.sub('', fragment).strip()
        if len(fragment) >= 8:
            yield fragment


def _explicit_candidates(text, present_tags):
    suggestions = []
    seen = set()
    for snippet in SPLIT.split(text):
        match = DECLARATION.match(snippet)
        if not match:
            continue
        label = match.group('axis')
        if label not in EXPLICIT_AXES:
            continue
        axis = EXPLICIT_AXES[label]
        value = match.group('value').strip().strip('「」『』`* ')
        if not value or len(value) > 90 or ':' in value or '：' in value:
            continue
        term = axis + ':' + value
        if term in present_tags or term in seen:
            continue
        seen.add(term)
        suggestions.append({'axis': axis, 'value': value, 'quote': value,
                            'proposed_search_term': term,
                            'status': 'REVIEW_ONLY_LITERAL_LABEL_NOT_SEMANTIC_PROOF'})
    return suggestions


def audit_design_output(result):
    if not isinstance(result, dict) or not isinstance(result.get('items'), list):
        raise ValueError('DESIGN_OUTPUT_REQUIRED')
    item_reports = []
    for unit in result['items']:
        if unit.get('operation', 'UPSERT') != 'UPSERT':
            continue
        text = unit['source_text']
        facets = unit['facets']
        quotes = [e['quote'] for entries in facets.values() for e in entries]
        present = {axis + ':' + e['value'] for axis, entries in facets.items() for e in entries}
        fragments = list(_clauses(text))
        # Literal overlap only. One exact quote of the whole document cannot
        # imply every sub-clause is semantically indexed.
        unmarked = []
        for fragment in fragments:
            witnessed = any(quote in fragment or (fragment in quote and len(quote) <= len(fragment) * 2)
                              for quote in quotes)
            if not witnessed:
                unmarked.append(fragment)
        suggestions = _explicit_candidates(text, present)
        item_reports.append({
            'item_id': unit['item_id'],
            'source_sha256': hashlib.sha256(text.encode('utf-8')).hexdigest(),
            'facet_count': sum(map(len, facets.values())),
            'text_fragments_examined': len(fragments),
            'fragments_without_local_facet_quote': unmarked,
            'unwitnessed_fragment_count': len(unmarked),
            'literal_label_suggestions': suggestions,
            'coverage_decision': ('REVIEW_REQUIRED' if unmarked or suggestions
                                  else 'NO_MECHANICAL_GAPS_DETECTED'),
        })
    pending = sum(x['unwitnessed_fragment_count'] for x in item_reports)
    candidates = sum(len(x['literal_label_suggestions']) for x in item_reports)
    return {
        'schema_version': SCHEMA,
        'source': 'DS90_DESIGN_OUTPUT_v001',
        'scope': 'LEXICAL_COVERAGE_HINTS_ONLY_NOT_SEMANTIC_COMPLETENESS',
        'items_audited': len(item_reports),
        'unwitnessed_fragments': pending,
        'literal_label_suggestions': candidates,
        'decision': 'REVIEW_REQUIRED' if pending or candidates else 'NO_MECHANICAL_GAPS_DETECTED',
        'facets_auto_committed': 0,
        'pkdb_mutated': False,
        'complete_semantic_tag_coverage_proved': False,
        'items': item_reports,
    }
