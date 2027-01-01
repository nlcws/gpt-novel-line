"""v0418: independent design-knowledge tags, *not* constrained to story cards.

Mechanical validation only. The designer is responsible for semantic tag selection.
NO implicit canon promotion, no PKDB changes, no inferred story/card content.
"""
from __future__ import annotations
import hashlib
import json
import re

FILE = '06_DESIGN_KNOWLEDGE_INDEX.json'
SCHEMA = 'DS90_DESIGN_KNOWLEDGE_INDEX_v001'
SCOPES = {
    'WORLD':'世界', 'DESIGN':'設計', 'SERIES':'シリーズ',
    'PART':'部', 'CHAPTER':'章', 'ACT':'幕', 'EPISODE':'話', 'SCENE':'場面',
    'REGION':'地域', 'CLIMATE':'気候', 'CITY':'街', 'TOWN':'町',
    'FACILITY':'施設', 'CHARACTER':'人物', 'ROLE':'役割', 'ORGANIZATION':'組織',
    'RELATION':'関係', 'EVENT':'出来事', 'TIMELINE':'時系列', 'RULE':'規則',
    'OBJECT':'物品', 'UNKNOWN':'未確定事項'
}
COVERAGE_STATES = {'TAGGED','NOT_ESTABLISHED'}
EDGE_KINDS = {'PART_OF','RELATES_TO','APPLIES_TO','APPEARS_IN','DEPENDS_ON','ROLE_OF'}

def verify_knowledge(files, valid_tag, safe_name, stop):
    if FILE not in files:
        return None
    try:
        obj = json.loads(files[FILE].decode('utf-8-sig'))
    except (UnicodeError, ValueError):
        stop('KNOWLEDGE_INDEX_JSON_INVALID')
    if not isinstance(obj,dict) or obj.get('schema_version')!=SCHEMA:
        stop('KNOWLEDGE_SCHEMA_INVALID')
    if obj.get('status')!='TMP_CANDIDATE_NOT_ADOPTED':
        stop('KNOWLEDGE_STATUS_INVALID')
    coverage=obj.get('coverage');nodes=obj.get('nodes')
    if not isinstance(coverage,dict) or set(coverage)!=set(SCOPES) or any(x not in COVERAGE_STATES for x in coverage.values()):
        stop('KNOWLEDGE_COVERAGE_INCOMPLETE')
    if not isinstance(nodes,list) or not nodes or len(nodes)>5000:
        stop('KNOWLEDGE_NODES_INVALID')
    seen=set(); artifacts=set();result=[]
    for n in nodes:
        if not isinstance(n,dict):stop('KNOWLEDGE_NODE_INVALID')
        nid=n.get('node_id');scope=n.get('scope');name=n.get('name')
        if not valid_tag(nid) or nid in seen:stop('KNOWLEDGE_NODE_ID_INVALID')
        seen.add(nid)
        if scope not in SCOPES or not valid_tag(name):stop('KNOWLEDGE_NODE_SCOPE_INVALID:'+nid)
        if n.get('assertion_state')!='PROPOSED' or n.get('db_state')!='UNCOMMITTED':
            stop('KNOWLEDGE_PREMATURE_CANON_OR_COMMIT:'+nid)
        terms=n.get('search_terms')
        if (not isinstance(terms,list) or len(terms)<2 or not all(valid_tag(t) for t in terms)
            or len(set(terms))!=len(terms) or '階層:'+SCOPES[scope] not in terms):
            stop('KNOWLEDGE_TAGS_INVALID:'+nid)
        member=n.get('source_member')
        if (not safe_name(member) or not member.startswith('06_DESIGN_NODES/')
            or not member.endswith('.json') or member not in files or member in artifacts):
            stop('KNOWLEDGE_SOURCE_MEMBER_INVALID:'+nid)
        artifacts.add(member)
        # A per-entity SOURCE is essential. Combining disjoint entities into a single
        # locator produces false positives for AND intersection.
        try: artifact=json.loads(files[member].decode('utf-8-sig'))
        except (UnicodeError,ValueError):stop('KNOWLEDGE_SOURCE_ARTIFACT_INVALID:'+nid)
        expect={k:n[k] for k in ['node_id','scope','name','assertion_state','search_terms','evidence','links']}
        if artifact!=expect:stop('KNOWLEDGE_SOURCE_ARTIFACT_MISMATCH:'+nid)
        proof=n.get('evidence')
        if not isinstance(proof,list) or not proof:stop('KNOWLEDGE_EVIDENCE_REQUIRED:'+nid)
        for p in proof:
            if not isinstance(p,dict) or set(p)!={'path','quote'}:stop('KNOWLEDGE_EVIDENCE_INVALID:'+nid)
            path=p['path'];q=p['quote']
            if not safe_name(path) or path not in files or path.startswith('06_DESIGN_') or path==FILE:
                stop('KNOWLEDGE_EVIDENCE_PATH_INVALID:'+nid)
            if not path.endswith(('.md','.txt')) or not isinstance(q,str) or len(q.strip())<8:
                stop('KNOWLEDGE_EVIDENCE_QUOTE_INVALID:'+nid)
            try: prose=files[path].decode('utf-8-sig')
            except UnicodeError:stop('KNOWLEDGE_EVIDENCE_ENCODING_INVALID:'+nid)
            # Existing episode-card tags cannot self-justify an unrelated design tag.
            prose=re.split(r'(?m)^##\s*タグ（設計中）\s*$',prose,maxsplit=1)[0]
            if q not in prose:stop('KNOWLEDGE_EVIDENCE_NOT_FOUND:'+nid)
        links=n.get('links')
        if (not isinstance(links,list) or any(not isinstance(x,dict) or set(x)!={'kind','target_id'}
           or x.get('kind') not in EDGE_KINDS or not valid_tag(x.get('target_id')) for x in links)):
            stop('KNOWLEDGE_LINK_INVALID:'+nid)
        visibility=n.get('card_projection')
        if visibility not in {'OMIT','OPTIONAL'}:stop('KNOWLEDGE_CARD_PROJECTION_INVALID:'+nid)
        result.append({'item_id':nid,'scope':scope,'name':name,'search_terms':terms,
                       'source_member':member,'source_sha256':hashlib.sha256(files[member]).hexdigest(),
                       'card_projection':visibility,'assertion_state':'PROPOSED',
                       'db_record_status':'NOT_COMMITTED','source_locator':None,'source_role':None})
    scopes={n['scope'] for n in result}
    for name in SCOPES:
        if (coverage[name]=='TAGGED') != (name in scopes):
            stop('KNOWLEDGE_COVERAGE_STATE_MISMATCH:'+name)
    for n in nodes:
        for e in n['links']:
            if e['target_id'] not in seen or e['target_id']==n['node_id']:
                stop('KNOWLEDGE_LINK_TARGET_INVALID:'+n['node_id'])
    return {'schema_version':SCHEMA,'decision':'PASS_MECHANICAL_DESIGN_INDEX_ONLY',
            'nodes':result,'node_count':len(result),
            'tag_total':sum(len(n['search_terms']) for n in result),
            'covered_scopes':sorted(scopes),
            'unestablished_scopes':sorted(set(SCOPES)-scopes),
            'coverage':coverage,'tag_authority':FILE,'source_per_entity_required':True,
            'card_full_inheritance_required':False,'canonical_semantics_verified':False,'db_mutated':False}
