import { createHash } from 'node:crypto';

// Optional, source-evidenced DESIGN stage under the ONE PROJECT_SEARCH route.
// Never merged into the authoritative PKDB packet or presented as canonical SOURCE.
const schema = 'DS90_DESIGN_LIVE_STATE_v001';
const sha = /^[0-9a-f]{64}$/;
const word = (s, max=128) => typeof s === 'string' && s.trim() !== '' && s === s.trim()
  && s.length <= max && !/[\x00-\x1f]/.test(s);
const digest = s => createHash('sha256').update(s, 'utf8').digest('hex');
const problem = (code, path, message) => ({code,path,message,decision:'STOP',nonOverrideable:true});
const obj = v => v!==null && typeof v==='object' && !Array.isArray(v);
const canonTags = n => {
  const terms=[];
  if(!obj(n.facets) || !Object.keys(n.facets).length)throw Error('facets required');
  if(typeof n.source_text!=='string'||!n.source_text.trim() || Buffer.byteLength(n.source_text,'utf8')>200000)throw Error('source required');
  let values=0;
  for(const [axis, entries] of Object.entries(n.facets)) {
    if(!word(axis,48)||axis.includes(':')||!Array.isArray(entries)||!entries.length)throw Error('facet axis invalid');
    for(const e of entries) {
      if(!obj(e)||!word(e.value,90)||e.value.includes(':')||typeof e.quote!=='string'||!e.quote.trim()||!n.source_text.includes(e.quote))throw Error('facet quote invalid');
      const term=`${axis}:${e.value}`;
      if(!word(term))throw Error('tag invalid');
      terms.push(term);
      if(++values>500)throw Error('too many facets');
    }
  }
  if(new Set(terms).size!==terms.length)throw Error('duplicate tags');
  return [...new Set([...terms,`種別:${n.kind}`,`設計状態:${n.design_state}`])].sort();
};

export function validateDesignStageForProject(request) {
  const state=request?.designLiveState;
  if(state===undefined)return {issues:[],state:null};
  const fail=(code,path,message)=>({issues:[problem(code,path,message)],state:null});
  const project=request?.externalContext?.projectKey;
  if(request?.operation!=='PROJECT_SEARCH')return fail('STAGE_ROUTE_FORBIDDEN','operation','design stage is available only inside PROJECT_SEARCH');
  if(!obj(state)||state.schema_version!==schema||!word(state.project_key,160))
    return fail('STAGE_SCHEMA_INVALID','designLiveState','a v001 design stage snapshot is required');
  if(request?.externalContext?.present!==true||!word(project,160)||state.project_key!==project)
    return fail('STAGE_PROJECT_BOUNDARY','externalContext.projectKey','stage must match the verified current project key');
  if(!Number.isInteger(state.revision)||state.revision<0||!obj(state.items)||!obj(state.retired)||
    !Array.isArray(state.history)||!obj(state.events)||state.db_mutated!==false||state.canon_adoption_proved!==false)
    return fail('STAGE_STATE_INVALID','designLiveState','invalid stage or claim of database/canon mutation');
  if(Object.keys(state.items).length>5000||Object.keys(state.retired).length>10000||
     state.history.length>10000||Object.keys(state.events).length>10000)
    return fail('STAGE_LIMIT_EXCEEDED','designLiveState','snapshot exceeds bounded design stage limits');
  if(request?.externalContext?.designStageRevision!==undefined &&
     request.externalContext.designStageRevision!==state.revision)
    return fail('STAGE_REVISION_DRIFT','designLiveState.revision','stage revision differs from mounted context');
  for(const [key,n] of Object.entries(state.items)) {
    if(!word(key,200)||!obj(n)||n.item_id!==key||n.active!==true||
      n.candidate_only!==true||n.db_state!=='UNCOMMITTED'||
      !word(n.kind,60)||!['CANDIDATE','HOLD','PROPOSED'].includes(n.design_state)||
      !Array.isArray(n.search_terms)||!sha.test(n.source_text_sha256??''))
      return fail('STAGE_ITEM_INVALID',`designLiveState.items.${key}`,'invalid stage item authority or schema');
    if(digest(n.source_text??'')!==n.source_text_sha256)
      return fail('STAGE_SOURCE_HASH_DRIFT',`designLiveState.items.${key}`,'source text SHA does not match');
    try {
      if(JSON.stringify(canonTags(n))!==JSON.stringify(n.search_terms))throw Error('projection does not match');
    }catch(e){return fail('STAGE_FACET_PROOF_INVALID',`designLiveState.items.${key}`,String(e.message));}
    if(Object.hasOwn(state.retired,key))return fail('STAGE_ACTIVE_RETIRED_COLLISION',`designLiveState.items.${key}`,'active and retired');
  }
  for(const [key,v] of Object.entries(state.events)) {
    if(!word(key,160)||!sha.test(v))return fail('STAGE_EVENT_LEDGER_INVALID','designLiveState.events','invalid event audit ledger');
  }
  return {issues:[],state};
}

export function queryDesignStage(state, search, externalContext) {
  if(state==null)return null;
  const mode=search?.mode??'AUTO';
  const all=Object.values(state.items);
  const query=typeof search?.query==='string'?search.query.trim():'';
  const tags=Array.isArray(search?.tags)?search.tags.map(s=>s.trim()):[];
  const offset=search?.offset??0,pageSize=search?.pageSize??100;
  if(!Number.isInteger(offset)||offset<0||!Number.isInteger(pageSize)||pageSize<1||pageSize>1000)
    throw Error('STAGE_PAGE_INVALID');
  let matches=[];
  if(mode==='AUTO') {
    matches=all.filter(n=>{
      if(search?.logical_id!=null||search?.locator!=null||search?.presetSlots!=null)return false;
      if(search?.record_id!=null&&search.record_id!==n.item_id)return false;
      if(tags.some(t=>!n.search_terms.includes(t)))return false;
      return !query||n.search_terms.some(t=>t.includes(query))||n.source_text.includes(query)||n.item_id.includes(query);
    });
  } else if(mode==='LIST_TAGS'||mode==='FIND_TAGS') {
    const counts=new Map();
    for(const n of all)for(const t of n.search_terms)counts.set(t,(counts.get(t)||0)+1);
    matches=[...counts].filter(([tag])=>mode==='LIST_TAGS'||tag.includes(query)).sort(([a],[b])=>a.localeCompare(b,'ja'))
      .map(([tag,count])=>({tag,indexed_record_count_stage:count}));
  }
  if(mode==='AUTO') {
    matches=matches.sort((a,b)=>a.item_id.localeCompare(b.item_id)).map(n=>({
      item_id:n.item_id,kind:n.kind,design_state:n.design_state,
      search_terms:[...n.search_terms],source_text_sha256:n.source_text_sha256,
      source_excerpt:n.source_text.slice(0,500),
      last_event_id:n.last_event_id,authority:'DESIGN_CANDIDATE_UNCOMMITTED',
      source_evidence:'LOCAL_STAGE_HASH_AND_FACET_QUOTES_ONLY',
      source_locator:null,source_materialized:false,canonical:false
    }));
  }
  return {
    section:'design_stage',project_key:state.project_key,revision:state.revision,
    stage_freshness:externalContext?.designStageRevision===state.revision?'REVISION_BOUND':'LATEST_UNVERIFIED',
    match_count:matches.length,results:matches.slice(offset,offset+pageSize),
    truncated:matches.length>offset+pageSize,retired_item_count:Object.keys(state.retired).length,
    state:'UNCOMMITTED_DESIGN_STAGE',canonical:false,db_mutated:false,
    source_authority_verified:false,pkdb_search_result:false,
    consistency_with_pkdb:'NOT_RECONCILED',
    search_entrypoint:'PROJECT_SEARCH',
    warning:'Candidate stage is not the PKDB, a materialized project SOURCE, or evidence of latest host state.'
  };
}
