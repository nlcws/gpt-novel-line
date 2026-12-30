import { validateShelfPointer } from "../indexing/validator.js";

const issue = (code, path, message) => ({code,path,message,decision:"STOP",nonOverrideable:true});
const SHA = /^[a-f0-9]{64}$/;

// The actual Python gateway is a host dependency; the runtime does not pretend to execute it.
export function buildProjectSearchAction(request, makeActionId) {
  const search=request?.search ?? {};
  const issues=[];
  const mode=search.mode ?? 'AUTO';
  const workflow=search.workflow ?? 'CANDIDATES';
  if(!['CANDIDATES','VERIFY_SOURCES','PREPARE_INPUT'].includes(workflow))
    issues.push(issue('PROJECT_SEARCH_WORKFLOW_INVALID','search.workflow','use CANDIDATES, VERIFY_SOURCES or PREPARE_INPUT'));
  if(workflow!=='CANDIDATES') {
    if(mode!=='AUTO') issues.push(issue('PROJECT_SEARCH_WORKFLOW_MODE_INVALID','search','source evidence and input proposal require AUTO search'));
    if(request?.externalContext?.present!==true)
      issues.push(issue('PROJECT_SEARCH_MOUNT_CONTEXT_REQUIRED','externalContext.present','verified project context is required before source reads'));
    const keys=[search.record_id,search.logical_id].filter(x=>x!=null);
    const explicitTags=Array.isArray(search.tags)&&search.tags.length>0;
    if((explicitTags?1:0)+keys.length!==1)
      issues.push(issue('PROJECT_SEARCH_EXACT_LOOKUP_REQUIRED','search','source verification requires exactly one of tags[], record_id or logical_id; text/presets/locator alone are suggestions'));
    if(search.locator!=null||search.presetSlots!=null||request?.knowledgeRequest?.residentClauses!=null)
      issues.push(issue('PROJECT_SEARCH_UNBOUND_QUERY_FORBIDDEN','search','verified source query must bind to one exact original indexed lookup; no independent resident query plan'));
    if(workflow==='PREPARE_INPUT'&&(!Array.isArray(request?.pkdbInputCandidates)||!request.pkdbInputCandidates.length))
      issues.push(issue('PROJECT_SEARCH_INPUT_CANDIDATES_REQUIRED','pkdbInputCandidates','explicit candidates required; no automatic DB registration'));
    if(request?.pkdbCommitAttempted===true)
      issues.push(issue('DS90_PKDB_COMMIT_FORBIDDEN','pkdbCommitAttempted','search and proposal never COMMIT'));
  }
  const maxVerifiedRecords=search.maxVerifiedRecords??25;
  if(!Number.isInteger(maxVerifiedRecords)||maxVerifiedRecords<1||maxVerifiedRecords>100)
    issues.push(issue('PROJECT_SEARCH_VERIFICATION_LIMIT_INVALID','search.maxVerifiedRecords','verification limit must be 1..100'));
  const allowed=['AUTO','LIST_TAGS','FIND_TAGS','PRESET_LIST','PRESET_SET','PRESET_CLEAR'];
  if(!allowed.includes(mode)) issues.push(issue('PROJECT_SEARCH_MODE_INVALID','search.mode','known unified interface operation required'));
  const term=typeof search.query==='string' ? search.query.trim() : null;
  const tags=search.tags;
  const hasTags=Array.isArray(tags)&&tags.length>0&&tags.every(x=>typeof x==='string'&&x.trim());
  const key=search.locator??search.logical_id??search.record_id??null;
  const slots=search.presetSlots;
  const hasSlots=Array.isArray(slots)&&slots.length>0;
  if(tags!=null&&!hasTags) issues.push(issue('PROJECT_SEARCH_TAGS_INVALID','search.tags','nonempty string tag array required'));
  if(slots!=null&&(!hasSlots||slots.length>5||slots.some(x=>!Number.isInteger(x)||x<1||x>5)||new Set(slots).size!==slots.length))
    issues.push(issue('PROJECT_SEARCH_PRESET_INVALID','search.presetSlots','distinct preset slots 1-5 required'));
  const shelfPrefixes=search.shelfPrefixes;
  if(shelfPrefixes!=null&&(!Array.isArray(shelfPrefixes)||!shelfPrefixes.length||shelfPrefixes.some(x=>typeof x!=='string'||x.trim()===''||x.startsWith('/')||x.split('/').includes('..'))))
    issues.push(issue('PROJECT_SEARCH_SCOPE_INVALID','search.shelfPrefixes','scope must be safe project-relative prefix array'));
  const slot=search.presetSlot;
  const presetTag=search.presetTag;
  if(mode==='AUTO') {
    if(!term&&!hasTags&&!key&&!hasSlots) issues.push(issue('PROJECT_SEARCH_QUERY_REQUIRED','search','query, tags, preset selection or source key required'));
    if(slot!=null||presetTag!=null) issues.push(issue('PROJECT_SEARCH_PRESET_INPUT_INVALID','search','preset mutation only in preset management mode'));
  } else if(mode==='FIND_TAGS') {
    if(!term) issues.push(issue('PROJECT_SEARCH_TAG_QUERY_REQUIRED','search.query','tag substring required'));
    if(tags!=null||key||hasSlots||shelfPrefixes||slot!=null||presetTag!=null)
      issues.push(issue('PROJECT_SEARCH_MODE_INPUT_INVALID','search','FIND_TAGS only takes query text and paging'));
  } else if(mode==='LIST_TAGS') {
    if(term||tags!=null||key||hasSlots||shelfPrefixes||slot!=null||presetTag!=null)
      issues.push(issue('PROJECT_SEARCH_MODE_INPUT_INVALID','search','LIST_TAGS only takes paging'));
  } else if(mode.startsWith('PRESET_')) {
    if(term||tags!=null||key||hasSlots||shelfPrefixes)
      issues.push(issue('PROJECT_SEARCH_MODE_INPUT_INVALID','search','preset management cannot run a search'));
    if(mode==='PRESET_LIST'&&(slot!=null||presetTag!=null))
      issues.push(issue('PROJECT_SEARCH_MODE_INPUT_INVALID','search','preset listing takes no slot'));
    if((mode==='PRESET_SET'||mode==='PRESET_CLEAR')&&(!Number.isInteger(slot)||slot<1||slot>5))
      issues.push(issue('PROJECT_SEARCH_PRESET_SLOT_INVALID','search.presetSlot','preset slot 1-5 required'));
    if(mode==='PRESET_SET'&&(typeof presetTag!=='string'||!presetTag.trim()||presetTag.length>128))
      issues.push(issue('PROJECT_SEARCH_PRESET_TAG_INVALID','search.presetTag','nonempty preset tag required'));
    if(mode==='PRESET_CLEAR'&&presetTag!=null)
      issues.push(issue('PROJECT_SEARCH_MODE_INPUT_INVALID','search.presetTag','cannot set tag while clearing'));
  }
  const pageSize=search.pageSize??100,offset=search.offset??0;
  if(!Number.isInteger(pageSize)||pageSize<1||pageSize>1000||!Number.isInteger(offset)||offset<0)
    issues.push(issue('PROJECT_SEARCH_PAGE_INVALID','search','pageSize 1..1000 and offset >=0 required'));
  if(issues.length) return {issues,action:null};
  const machineRequest={mode};
  if(mode==='AUTO') {
    Object.assign(machineRequest,{...(term?{term}:{}),...(hasTags?{tags:tags.map(x=>x.trim())}:{}),
      ...(search.locator?{locator:search.locator}:{}),...(search.logical_id?{logical_id:search.logical_id}:{}),
      ...(search.record_id?{record_id:search.record_id}:{}),...(hasSlots?{preset_slots:slots}:{}),
      ...(shelfPrefixes?{prefixes:shelfPrefixes}:{}),include_text:search.includeText!==false});
  } else if(mode==='FIND_TAGS'||mode==='LIST_TAGS'){
    Object.assign(machineRequest,{...(term?{term}:{}),page_size:pageSize,offset,
      include_aliases:search.includeAliases===true});
  } else if(mode==='PRESET_SET') Object.assign(machineRequest,{preset_slot:slot,preset_tag:presetTag.trim()});
  else if(mode==='PRESET_CLEAR') machineRequest.preset_slot=slot;
  const actionId=makeActionId('PROJECT_SEARCH');
  return {issues:[],action:{actionId,actionType:'PROJECT_SEARCH',skillId:'PKDB_UNIFIED_SEARCH_v003',
    backend:'PKDB_CORE_UNIFIED_INTERFACE',projectSearchRequest:machineRequest,
    projectMountScope:'EXPLICIT_PROJECT_MOUNTS_ONLY',contentAuthority:'CURRENT_PROJECT_SHELF_NOT_SEARCH_RESULT',
    expectedResult:{packetVersion:'PKDB_UNIFIED_SEARCH_v003_CANDIDATE',decision:'DELIVERED_OR_BLOCKED'}}};
}

export function validateProjectSearchResult(action,result) {
  const issues=[];
  const intendedMode=action?.projectSearchRequest?.mode;
  if(result?.actionId!==action?.actionId || result?.actionType!=='PROJECT_SEARCH')
    issues.push(issue('PROJECT_SEARCH_ACTION_MISMATCH','hostResult','action identity mismatch'));
  const p=result?.packet;
  if(!p||p.interface_version!=='PKDB_UNIFIED_SEARCH_v003_CANDIDATE'||p.mode!==intendedMode)
    issues.push(issue('PROJECT_SEARCH_PACKET_INVALID','hostResult.packet','unified gateway v003 packet/mode required'));
  if(p?.decision!=='DELIVERED'||p?.external_search_performed!==false||p?.source_authority_verified!==false)
    issues.push(issue('PROJECT_SEARCH_BOUNDARY_INVALID','hostResult.packet','project-local candidate packet required'));
  if(intendedMode.startsWith('PRESET_')) {
    if(p?.db_mutated!==false||p?.no_mutation!==(intendedMode==='PRESET_LIST')||
       p?.config_mutated!==(intendedMode!=='PRESET_LIST')||!Array.isArray(p?.presets)||
       p.presets.length!==5||p.presets.some((s,i)=>s?.slot!==i+1||(s.tag!==null&&typeof s.tag!=='string')))
      issues.push(issue('PROJECT_SEARCH_PRESET_RESULT_INVALID','hostResult.packet','five slots; config-only mutation must be explicit'));
  } else if(p?.no_mutation!==true) {
    issues.push(issue('PROJECT_SEARCH_READ_ONLY_REQUIRED','hostResult.packet','read-only search required'));
  }
  if(intendedMode==='AUTO') {
    const requested=action?.projectSearchRequest ?? {};
    const needsText=typeof requested.term==='string' && requested.include_text===true;
    if(needsText) {
      const text=p?.sections?.text_records;
      if(text?.decision!=='DELIVERED'||!Array.isArray(text?.matches))
        issues.push(issue('PROJECT_SEARCH_TEXT_COVERAGE_REQUIRED','hostResult.packet.sections.text_records','literal text search may not be silently skipped'));
      if(requested.prefixes===undefined) {
        const scope=p?.scope_resolution;
        if(scope?.policy!=='VERIFIED_PROJECT_SEMANTIC_MOUNTS'||!Array.isArray(scope?.prefixes)||!scope.prefixes.length||
          !Number.isInteger(scope?.verified_source_files)||scope.verified_source_files<1||
          !SHA.test(scope?.manifest_sha256??'')||scope.source_authority_verified!==false||
          JSON.stringify(text?.query?.shelf_prefixes)!==JSON.stringify(scope?.prefixes))
          issues.push(issue('PROJECT_SEARCH_SCOPE_PROOF_REQUIRED','hostResult.packet.scope_resolution','verified project mount scope required for automatic literal search'));
      } else if(JSON.stringify(text?.query?.shelf_prefixes)!==JSON.stringify(requested.prefixes)) {
        issues.push(issue('PROJECT_SEARCH_SCOPE_MISMATCH','hostResult.packet.sections.text_records','host text scope differs from explicit request'));
      }
    }
    const sections=p?.sections;
    if(!sections||typeof sections!=='object'||Array.isArray(sections))
      issues.push(issue('PROJECT_SEARCH_SECTIONS_REQUIRED','hostResult.packet.sections','search sections required'));
    for(const k of ['tag_records','reverse_tags','text_records']) {
      const section=sections?.[k];
      if(section==null)continue;
      if(section.decision!=='DELIVERED'||!Array.isArray(section.matches)||section.match_count!==section.matches.length)
        issues.push(issue('PROJECT_SEARCH_SECTION_INVALID',`sections.${k}`,'source match count and DELIVERED required'));
      else for(const [i,m] of section.matches.entries()) {
        const path=`sections.${k}.matches[${i}]`;
        const locator=m?.source_locator;
        if(locator!=null){
          // URI locators are indexed candidates for an explicit K02 source-object
          // route, never paths for K04. Search must still be able to discover them.
          if(/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(locator)) {
            if(!/^portable-origin:\/\/5000$|^legacy-archive:\/\/[^\s]+$/.test(locator))
              issues.push(issue('PROJECT_SEARCH_UNSUPPORTED_URI',path+'.source_locator','only explicitly known materialize candidates are accepted'));
          } else issues.push(...validateShelfPointer(locator,path+'.source_locator').map(x=>issue(x.code,x.path,x.message)));
          if(!SHA.test(m?.source_sha256??''))issues.push(issue('PROJECT_SEARCH_SHA_INVALID',path+'.source_sha256','exact lowercase SHA required'));
        }
      }
    }
    if(sections?.tag_candidates && (sections.tag_candidates.decision!=='DELIVERED'||!Array.isArray(sections.tag_candidates.results)))
      issues.push(issue('PROJECT_SEARCH_TAG_CANDIDATES_INVALID','sections.tag_candidates','tag registry candidates invalid'));
  } else if(intendedMode==='LIST_TAGS'||intendedMode==='FIND_TAGS') {
    if(!Array.isArray(p?.results)||!Number.isInteger(p?.match_count)||p.match_count<p.results.length||
       p.results.some(x=>typeof x?.tag!=='string'||!Number.isInteger(x.indexed_record_count_raw)||x.indexed_record_count_raw<0))
      issues.push(issue('PROJECT_SEARCH_TAG_INVENTORY_INVALID','hostResult.packet','tag list shape/count invalid'));
  }
  return {issues,packet:issues.length===0?structuredClone(p):null};
}

// Public PROJECT_SEARCH owns the sequence. K01/K02/K04 remain resident primitives,
// not additional user-facing workflows; K03 is proposal-only.
export function bindProjectSearchAccessRequest(request) {
  const search=request?.search??{};
  const kind=Array.isArray(search.tags)&&search.tags.length?'SEARCH_TERM':
    search.record_id!=null?'RECORD_ID':'LOGICAL_ID';
  const values=kind==='SEARCH_TERM'?search.tags:kind==='RECORD_ID'?[search.record_id]:[search.logical_id];
  return {
    ...request,
    search:{...search,intents:values.map(value=>({kind,value,required:true}))},
    knowledgeRequest:{...(request.knowledgeRequest??{}),
      allowSourceMaterializeFallback:search.allowMaterializeFallback===true}
  };
}

export function validateProjectSearchSourceBinding(searchPacket, evidence, search) {
  const issues=[];
  const section=Array.isArray(search?.tags)&&search.tags.length?
    searchPacket?.sections?.tag_records:searchPacket?.sections?.reverse_tags;
  const matched=section?.matches;
  if(section?.decision!=='DELIVERED'||!Array.isArray(matched)||matched.length===0)
    return [issue('PROJECT_SEARCH_NO_EXACT_SOURCE','searchResult','exact indexed SOURCE matches required for source verification')];
  if(matched.length>(search.maxVerifiedRecords??25))
    issues.push(issue('PROJECT_SEARCH_VERIFY_SCOPE_TOO_LARGE','searchResult','narrow the indexed query before reading SOURCE bytes'));
  const indexedSnapshot=section.snapshot_sha256;
  if(!SHA.test(indexedSnapshot??'')||indexedSnapshot!==evidence?.snapshot?.snapshot_sha256)
    issues.push(issue('PROJECT_SEARCH_INDEX_SNAPSHOT_MISMATCH','searchResult','K01 and unified index must resolve the same DB snapshot'));
  const matchesById=new Map(matched.filter(x=>typeof x?.record_id==='string').map(x=>[x.record_id,x]));
  const resolved=evidence?.resolvedRecordIds??[];
  if(!Array.isArray(resolved)||resolved.length===0||resolved.length>(search.maxVerifiedRecords??25))
    issues.push(issue('PROJECT_SEARCH_RESOLVED_SET_INVALID','knowledgeEvidence','no records or more than the permitted verification limit'));
  for(const rid of resolved) {
    const candidate=matchesById.get(rid);
    if(!candidate){ issues.push(issue('PROJECT_SEARCH_K01_RESULT_NOT_INDEXED','knowledgeEvidence','K01 result is not in the original unified index result: '+rid));continue; }
    const record=evidence.semanticRecords?.find(x=>(x.record_id??x.recordId)===rid);
    const payload=record?.payload??{};
    const materialized=evidence.materializedSources?.find(x=>x.sourceId===rid);
    if(candidate.source_sha256&&materialized?.sha256&&candidate.source_sha256!==materialized.sha256)
      issues.push(issue('PROJECT_SEARCH_MATERIALIZED_SOURCE_SHA_DRIFT','knowledgeEvidence','index and K02 disagree about exact source bytes: '+rid));
    if(candidate.source_sha256&&payload.sha256&&candidate.source_sha256!==payload.sha256)
      issues.push(issue('PROJECT_SEARCH_SOURCE_SHA_DRIFT','knowledgeEvidence','index and K01 disagree about source bytes: '+rid));
    if(candidate.source_locator&&payload.locator&&candidate.source_locator!==payload.locator)
      issues.push(issue('PROJECT_SEARCH_SOURCE_PATH_DRIFT','knowledgeEvidence','index and K01 disagree about source locator: '+rid));
  }
  if(evidence?.evidenceComplete!==true)
    issues.push(issue('PROJECT_SEARCH_SOURCE_PROOF_INCOMPLETE','knowledgeEvidence','K04 or explicit K02 evidence must be complete'));
  return issues;
}
