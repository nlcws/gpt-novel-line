"""Mechanical facet/evidence integrity for DS90 design-candidate intake v0417.

No semantic authoring, no automatic term derivation, no PKDB commit.
"""
from __future__ import annotations
import re

FACETS_SCHEMA = 'DS90_DESIGN_TAG_FACETS_v001'
AXES = {'STATUS','VIEWPOINT','CAST','ROLE','SCENE','OBJECT','ACTION',
        'THEME','BOUNDARY','UNKNOWN','OUTCOME','TEMPORAL','PUBLICATION','TONE','RELATION'}


def verify_design_facets(files, registered, ids, cards, valid_tag, safe_name, stop):
    """Validate optional facet ledger; return audit description or None.

    `stop(code)` raises the intake-specific STOP exception.
    """
    name='04_DESIGN_TAG_FACETS.json'
    if name not in files:
        return None
    import json
    try:
        obj=json.loads(files[name].decode('utf-8-sig'))
    except (UnicodeError,ValueError):
        stop('FACET_JSON_INVALID')
    if not isinstance(obj,dict) or obj.get('schema_version')!=FACETS_SCHEMA:
        stop('FACET_SCHEMA_INVALID')
    if obj.get('status')!='TMP_CANDIDATE_NOT_ADOPTED' or obj.get('source_register')!='04_DESIGN_TAG_REGISTER.csv':
        stop('FACET_AUTHORITY_STATE_INVALID')
    entries=obj.get('items')
    if not isinstance(entries,list) or len(entries)!=len(ids):
        stop('FACET_ITEMS_INVALID')
    indexed={}
    for entry in entries:
        if not isinstance(entry,dict):stop('FACET_ITEM_INVALID')
        iid=entry.get('episode_id')
        if iid not in ids or iid in indexed:stop('FACET_ITEM_ID_INVALID')
        indexed[iid]=entry
    if set(indexed)!=set(ids):stop('FACET_ITEM_COVERAGE_INVALID')
    details=[]
    for iid in ids:
        entry=indexed[iid];reg=registered[iid];baseline=entry.get('baseline_tags');groups=entry.get('facets');final=entry.get('search_terms')
        if entry.get('design_id')!=reg['design_id']:
            stop('FACET_DESIGN_ID_MISMATCH:'+iid)
        if not isinstance(baseline,list) or not baseline or not all(valid_tag(x) for x in baseline) or len(set(baseline))!=len(baseline):
            stop('FACET_BASELINE_INVALID:'+iid)
        if not isinstance(groups,list) or not groups:
            stop('FACET_GROUPS_EMPTY:'+iid)
        extra=[]; axes=[]
        for group in groups:
            if not isinstance(group,dict) or group.get('axis') not in AXES:
                stop('FACET_AXIS_INVALID:'+iid)
            axis=group['axis'];tags=group.get('tags');source=group.get('evidence')
            if not isinstance(tags,list) or not tags or not all(valid_tag(x) for x in tags) or len(set(tags))!=len(tags):
                stop('FACET_TERMS_INVALID:'+iid)
            if not isinstance(source,dict) or not isinstance(source.get('path'),str) or not safe_name(source['path']) or source['path'] not in files:
                stop('FACET_EVIDENCE_PATH_INVALID:'+iid)
            path=source['path'];quote=source.get('quote')
            if not path.lower().endswith(('.md','.txt')) or not isinstance(quote,str) or len(quote.strip())<8:
                stop('FACET_EVIDENCE_QUOTE_INVALID:'+iid)
            if path.startswith('01_STORY_CARDS/') and path!=cards[iid]:
                stop('FACET_FOREIGN_CARD_REFERENCE:'+iid)
            try: content=files[path].decode('utf-8-sig')
            except UnicodeError:stop('FACET_EVIDENCE_ENCODING_INVALID:'+iid)
            # A card's tag section is NOT independent evidence of its own tags.
            if path.startswith('01_STORY_CARDS/'):
                content=re.split(r'(?m)^##\s*タグ（設計中）\s*$',content,maxsplit=1)[0]
            if quote not in content:
                stop('FACET_EVIDENCE_NOT_FOUND:'+iid+':'+axis)
            extra.extend(tags);axes.append(axis)
        merged=baseline+extra
        if len(set(merged))!=len(merged):stop('FACET_DUPLICATE_TERM:'+iid)
        if not isinstance(final,list) or merged!=final or merged!=reg['tags']:
            stop('FACET_REGISTER_MISMATCH:'+iid)
        details.append({'episode_id':iid,'baseline_tags':len(baseline),'additional_tags':len(extra),
                       'total_tags':len(merged),'axes':sorted(set(axes)),'evidence_groups':len(groups),
                       'verbatim_evidence_present':True,'semantic_fit_editorially_proven':False})
    return {'schema_version':FACETS_SCHEMA,'decision':'PASS_MECHANICAL_EVIDENCE_ONLY',
            'items':details,'total_tags':sum(d['total_tags'] for d in details),
            'source_verified':name,'db_mutated':False}
