import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {stableStringify, assertJsonRoundTripData} from './json-data.js';
import {V28_SHA, SOURCE_KINDS, REQUIRED_EPISODE_SOURCES, OPERATIONS} from './program.js';
import {verifyV28Review} from './v28-default-application.js';
export const sha256 = s => createHash('sha256').update(s,'utf8').digest('hex');
export const digest = v => sha256(stableStringify(v));
export const clone = v => assertJsonRoundTripData(v).parsed;
export const hasText = s => typeof s === 'string' && s.trim().length > 0;
// Identical delivery-label trust boundary at intake, title selection, and terminal.
// Delivery labels may be printed in file headings and consumed by terminals.
// Reject C0/C1 controls, line/paragraph separators and ALL Unicode format
// characters (Cf), including invisible joiners, soft hyphens and bidi controls.
// A work deliberately requiring such typography needs a separately authorized
// rendering workflow, not the untrusted delivery-label path.
export const safeDeliveryLabel = s => typeof s === 'string' && wellFormedUtf16(s) && !/[\x00-\x1f\x7f-\x9f\u2028\u2029\p{Cf}]/u.test(s);
export function wellFormedUtf16(s) {
 if(typeof s!=='string')return false;
 for(let i=0;i<s.length;i++) {
  const c=s.charCodeAt(i);
  if(c>=0xD800&&c<=0xDBFF) {
   if(i+1===s.length)return false;
   const n=s.charCodeAt(++i);if(n<0xDC00||n>0xDFFF)return false;
  } else if(c>=0xDC00&&c<=0xDFFF)return false;
 }
 return true;
}
function safeUtf16Boundary(text,index) {
 if(index<=0||index>=text.length)return true;
 const prev=text.charCodeAt(index-1),next=text.charCodeAt(index);
 return !(prev>=0xD800&&prev<=0xDBFF&&next>=0xDC00&&next<=0xDFFF);
}
// A received draft is evidence of its own wording, never authority for new world/plot facts.
// Likewise v28 provides prose controls, not novel events or fixed narrative conditions.
export const FACT_AUTHORITY_KINDS = Object.freeze(['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN','PRIOR_EP','NEXT_EP']);
export const REQUIREMENT_AUTHORITY_KINDS = Object.freeze([...FACT_AUTHORITY_KINDS,'EP_LAYER']);
export const LAYER_BASIS_KINDS = Object.freeze(['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN']);
// Claims in generation controls or prose are observations, not source-of-truth facts.
export const CANON_CLAIM_KINDS = Object.freeze(['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN']);
export function need(ok, code, status='STOP_EVIDENCE') {if(!ok) {const e=new Error(code);e.code=code;e.status=status;throw e;}}
export function anchor(text,a,allowEmpty=false) {
 need(a && Number.isSafeInteger(a.start) && Number.isSafeInteger(a.end) && a.start>=0 && a.end>=a.start && a.end<=text.length,'ANCHOR_RANGE_INVALID');
 need(safeUtf16Boundary(text,a.start)&&safeUtf16Boundary(text,a.end),'ANCHOR_SPLITS_SURROGATE_PAIR');
 need(typeof a.quote==='string' && (allowEmpty || a.quote.length>0) && text.slice(a.start,a.end)===a.quote,'ANCHOR_QUOTE_MISMATCH');
 return a;
}
export function localV28() {const text=readFileSync(new URL('../source/話レイヤー_v28_AI_NATIVE_CURRENT.md',import.meta.url),'utf8');need(sha256(text)===V28_SHA,'V28_CANON_HASH_MISMATCH');return text;}
export function sourceRef(s,ref) {const src=s.sources.find(x=>x.id===ref?.sourceId);need(src?.status==='MACHINE_BYTES_PRESENT','SOURCE_REF_UNVERIFIED');anchor(src.text,ref.anchor);return src;}
export function sourcePreflight(r,full) {
 const sources=clone(r.sources??[]);need(Array.isArray(sources),'SOURCES_ARRAY_REQUIRED');const ids=new Set();
 if(!sources.some(x=>x.kind==='PW_BODY'))sources.push({id:'__RECEIVED_BODY__',kind:'PW_BODY',status:'MACHINE_BYTES_PRESENT',text:r.body,sha256:sha256(r.body)});
 for(const x of sources) {
  need(hasText(x.id)&&!ids.has(x.id),'SOURCE_ID_INVALID_OR_DUPLICATE');ids.add(x.id);
  need(SOURCE_KINDS.includes(x.kind),'SOURCE_KIND_INVALID');
  need(['MACHINE_BYTES_PRESENT','NOT_READ','MISSING','UNKNOWN','HOST_ATTESTED'].includes(x.status),'SOURCE_STATUS_INVALID');
  if(x.status==='MACHINE_BYTES_PRESENT') need(hasText(x.text)&&wellFormedUtf16(x.text)&&sha256(x.text)===x.sha256,'SOURCE_HASH_OR_UTF16_INVALID');
  else need(x.claims==null || x.claims.length===0,'UNVERIFIED_SOURCE_CLAIMS_DENIED');
  if(x.episodeId!=null && !['PRIOR_EP','NEXT_EP','INDEPENDENT_REVIEW'].includes(x.kind)) need(x.episodeId===r.episodeId,'SOURCE_EPISODE_MISMATCH');
  if(x.kind==='V28_RUNTIME'&&x.status==='MACHINE_BYTES_PRESENT') need(x.sha256===V28_SHA,'V28_SOURCE_HASH_MISMATCH');
 }
 const readKinds=full&&r.sourcePolicy==='STRICT_PACK'?REQUIRED_EPISODE_SOURCES:[];
 for(const kind of [...readKinds,...(r.requiredSourceKinds??[])]) need(sources.some(x=>x.kind===kind&&x.status==='MACHINE_BYTES_PRESENT'),`MISSING_REQUIRED_SOURCE:${kind}`,'HOLD_MISSING_SOURCE');
 if(full && (r.continuityScope==='SERIES_CONTEXT'||(r.sourcePolicy==='STRICT_PACK'&&r.continuityScope!=='EPISODE_ONLY'))) for(const kind of ['PRIOR_EP','NEXT_EP']) need(sources.some(x=>x.kind===kind&&x.status==='MACHINE_BYTES_PRESENT'),`MISSING_REQUIRED_SOURCE:${kind}`,'HOLD_MISSING_SOURCE');
 const body=sources.filter(x=>x.kind==='PW_BODY');need(body.every(x=>x.status==='MACHINE_BYTES_PRESENT'&&x.text===r.body),'PW_BODY_BASELINE_MISMATCH');
 // Host-extracted fact claims retain their quoted source. Comparisons certify typed equality only.
 const facts=new Map();const ctx={sources};
 for(const x of sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT')) for(const c of x.claims??[]) {
  need(hasText(c.key)&&hasText(c.value),'SOURCE_CLAIM_INVALID');anchor(x.text,c.anchor);
  need(c.anchor.quote.includes(c.value),'SOURCE_CLAIM_VALUE_NOT_QUOTED');
  need(CANON_CLAIM_KINDS.includes(x.kind),'SOURCE_CLAIM_NOT_CANON_AUTHORITY');
  if(CANON_CLAIM_KINDS.includes(x.kind)) {
   need(!facts.has(c.key)||facts.get(c.key)===c.value,`CANON_CONFLICT:${c.key}`,'STOP_CONFLICT');facts.set(c.key,c.value);
  }
 }
 for(const l of r.lockedText??[]) {sourceRef(ctx,l.source);need(hasText(l.text)&&l.source.anchor.quote.includes(l.text)&&r.body.includes(l.text),'LOCK_NOT_BOUND_TO_BASELINE');}
 return sources;
}
// Native PW/DS binding manifest: derive selected fields from actual bytes,
// not by synthesizing a replacement authority document. Host explicitly
// provides each design-basis anchor; the machine never guesses semantic links.
function entireSource(src){
 need(src?.kind==='EP_LAYER'&&src.status==='MACHINE_BYTES_PRESENT'&&hasText(src.text)&&sha256(src.text)===src.sha256,'NATIVE_LAYER_SOURCE_REQUIRED','HOLD_MISSING_SOURCE');
 return {sourceId:src.id,anchor:{start:0,end:src.text.length,quote:src.text}};
}
function nativeApplicationFields(text){
 const section=/^## Runtime Application[ \t]*\r?$/gm;
 const matches=[...text.matchAll(section)];
 need(matches.length===1,'NATIVE_LAYER_RUNTIME_APPLICATION_SECTION_REQUIRED','HOLD_MISSING_SOURCE');
 const header=matches[0];const start=header.index+header[0].length;
 const next=/^## [^\r\n]+/gm;next.lastIndex=start;const stop=next.exec(text)?.index??text.length;
 const block=text.slice(start,stop);
 const starts=[...block.matchAll(/^- ([a-z][a-z_0-9]*):(?:[ \t]*[^\r\n]*)?\r?$/gm)];
 const fields=new Map();
 for(let i=0;i<starts.length;i++){
  const m=starts[i],end=starts[i+1]?.index??block.length;
  // The source line and its indented subordinate lines are the exact field.
  // Blank separators at the end are not part of that field.
  const quote=block.slice(m.index,end).replace(/[\r\n]+$/u,'');
  need(!fields.has(m[1])&&hasText(quote),'NATIVE_LAYER_DUPLICATE_OR_EMPTY_FIELD');
  // Reject free-standing unrelated body in the purported field.
  need(quote.split(/\r?\n/).slice(1).every(x=>!x.trim()||/^[ \t]+/.test(x)),'NATIVE_LAYER_UNEXPECTED_FIELD_CONTENT');
  const offset=start+m.index;fields.set(m[1],{start:offset,end:offset+quote.length,quote});
 }
 return fields;
}
export function buildNativeLayerContract({episodeId,sources,manifestSourceId,applicationSourceId,bases}){
 need(Array.isArray(sources)&&manifestSourceId!==applicationSourceId,'NATIVE_LAYER_DISTINCT_SOURCES_REQUIRED');
 const ms=sources.find(x=>x.id===manifestSourceId),ls=sources.find(x=>x.id===applicationSourceId);
 const source=entireSource(ms),application=entireSource(ls);
 let m;try{m=JSON.parse(ms.text);}catch{need(false,'NATIVE_LAYER_MANIFEST_JSON_REQUIRED');}
 need(m&&m.episode_id===episodeId,'NATIVE_LAYER_EPISODE_MISMATCH','HOLD_MISSING_SOURCE');
 need(m.usedAsReadSubstitute===false&&m.usedAsStorySource===false&&m.dynamicOverlay===false&&m.autoInsert===false&&m.profileActivates===false,'NATIVE_LAYER_MANIFEST_BOUNDARY_INVALID');
 need(Array.isArray(m.enabled_layers)&&m.enabled_layers.every(x=>typeof x==='string'&&/^[a-z][a-z_0-9]*$/.test(x))&&new Set(m.enabled_layers).size===m.enabled_layers.length,'NATIVE_LAYER_ENABLED_INVALID');
 // The application may repeat machine-readable boundary metadata. When it
 // does, reject disagreement rather than silently preferring one source.
 const applicationHeader=ls.text.split(/^## Runtime Application[ \t]*\r?$/m)[0];
 for(const key of ['activation_mode','writer_rule','dynamicOverlay','autoInsert','profileActivates','writer_filter']){
  const declarations=[...applicationHeader.matchAll(new RegExp('(?:^|\\s)'+key+':[ \\t]*([^\\s]+)','g'))].map(x=>x[1]);
  if(declarations.length) need(Object.hasOwn(m,key)&&declarations.every(v=>v===String(m[key])),'NATIVE_LAYER_HEADER_CONFLICT:'+key,'STOP_CONFLICT');
 }
 if(Object.hasOwn(m,'disabled_layers'))need(Array.isArray(m.disabled_layers)&&m.disabled_layers.every(x=>typeof x==='string'&&/^[a-z][a-z_0-9]*$/.test(x))&&new Set(m.disabled_layers).size===m.disabled_layers.length,'NATIVE_LAYER_DISABLED_INVALID');
 const activation={activation_mode:m.activation_mode,writer_rule:m.writer_rule,enabled_layers:m.enabled_layers,...(Object.hasOwn(m,'disabled_layers')?{disabled_layers:m.disabled_layers}:{}),...(Object.hasOwn(m,'preset_id')?{preset_id:m.preset_id}:{}),...(Object.hasOwn(m,'explicitAuthority')?{explicitAuthority:m.explicitAuthority}:{}),...(Object.hasOwn(m,'full_activation_reason')?{full_activation_reason:m.full_activation_reason}:{})};
 const bindingManifest={dynamicOverlay:m.dynamicOverlay,autoInsert:m.autoInsert,profileActivates:m.profileActivates};
 need(Array.isArray(bases)&&digest(bases.map(b=>b.id).sort())===digest(m.enabled_layers.slice().sort()),'NATIVE_LAYER_BASIS_SET_MISMATCH','HOLD_MISSING_SOURCE');
 const fields=m.enabled_layers.length?nativeApplicationFields(ls.text):new Map();
 const items=m.enabled_layers.map(id=>{
  const a=fields.get(id);need(a,'NATIVE_LAYER_SELECTED_FIELD_NOT_FOUND:'+id,'HOLD_MISSING_SOURCE');
  const basis=bases.find(b=>b.id===id).basis;
  const bs=sourceRef({sources},basis);need(LAYER_BASIS_KINDS.includes(bs.kind),'LAYER_BASIS_NOT_DESIGN_AUTHORITY');
  return {id,expectedEffect:a.quote,basis,selected:{sourceId:ls.id,anchor:a}};
 });
 return clone({format:'NATIVE_BINDING_MANIFEST_V001',source,application,activation,bindingManifest,items});
}
export function layerContract(r,sources) {
 const x=r.layerContract;need(x,'LAYER_CONTRACT_REQUIRED','HOLD_MISSING_SOURCE');
 const src=sourceRef({sources},x.source);need(src.kind==='EP_LAYER','LAYER_AUTHORITY_KIND_INVALID');
 if(x.format==='NATIVE_BINDING_MANIFEST_V001'){
  const derived=buildNativeLayerContract({episodeId:r.episodeId,sources,manifestSourceId:x.source.sourceId,applicationSourceId:x.application?.sourceId,bases:x.items?.map(i=>({id:i.id,basis:i.basis}))});
  need(digest(derived)===digest(x),'NATIVE_LAYER_SOURCE_BINDING_MISMATCH');
 }else{
  need(x.format==null,'LAYER_FORMAT_UNKNOWN');
  let declared;try{declared=JSON.parse(x.source.anchor.quote);}catch{need(false,'LAYER_CONTRACT_JSON_REQUIRED');}
  need(digest(declared)===digest({activation:x.activation,bindingManifest:x.bindingManifest,items:x.items}),'LAYER_SOURCE_BINDING_MISMATCH');
 }
 const a=x.activation,m=x.bindingManifest;
 need(['OFF','PRESET','SELECT','FULL'].includes(a?.activation_mode),'LAYER_MODE_INVALID');
 need(a.writer_rule==='enabled_layers_only'&&Array.isArray(a.enabled_layers),'LAYER_WRITER_RULE_INVALID');
 need(new Set(a.enabled_layers).size===a.enabled_layers.length && a.enabled_layers.every(hasText),'LAYER_KEYS_INVALID');
 need(m?.dynamicOverlay===false&&m.autoInsert===false&&m.profileActivates===false,'LAYER_BINDING_MANIFEST_INVALID');
 need(Array.isArray(x.items),'LAYER_ITEMS_REQUIRED');
 need(digest([...x.items.map(i=>i.id)].sort())===digest([...a.enabled_layers].sort()),'ENABLED_LAYER_ITEM_SET_MISMATCH');
 need(!a.enabled_layers.some(id=>(a.disabled_layers??[]).includes(id)),'ENABLED_DISABLED_LAYER_CONFLICT');
 if(a.activation_mode==='OFF')need(!x.items.length,'OFF_HAS_ENABLED_ITEMS');else need(x.items.length>0,'ACTIVE_LAYERS_EMPTY');
 if(a.activation_mode==='PRESET')need(hasText(a.preset_id),'PRESET_ID_REQUIRED');
 if(a.activation_mode==='FULL')need(a.explicitAuthority===true&&hasText(a.full_activation_reason),'FULL_AUTHORITY_REQUIRED');
 for(const i of x.items) {need(hasText(i.id)&&hasText(i.expectedEffect),'LAYER_EXPECTED_EFFECT_REQUIRED');const basis=sourceRef({sources},i.basis);need(LAYER_BASIS_KINDS.includes(basis.kind),'LAYER_BASIS_NOT_DESIGN_AUTHORITY');}
 return clone(x);
}
export function sceneMap(body,scenes) {
 need(Array.isArray(scenes)&&scenes.length>0,'SCENE_MAP_REQUIRED');let cursor=0;const ids=new Set();
 for(const s of scenes) {
  need(hasText(s.scene_id)&&!ids.has(s.scene_id),'SCENE_ID_INVALID');ids.add(s.scene_id);anchor(body,s.anchor);
  need(s.anchor.start===cursor,'WHOLE_TEXT_MAP_GAP_OR_OVERLAP');cursor=s.anchor.end;
  for(const f of ['event','causality','role','pressure','bridge','aftertaste'])need(hasText(s[f]),`SCENE_FIELD_REQUIRED:${f}`);
  need(Array.isArray(s.characters)&&Array.isArray(s.layers),'SCENE_ARRAY_REQUIRED');
 }
 need(cursor===body.length,'WHOLE_TEXT_MAP_INCOMPLETE');return clone(scenes);
}
// Every recorded scene layer must have been selected by the episode contract.
// A selected but missing effect is a valid diagnostic finding, not an automatic STOP.
export function sceneLayerTrace(s,scenes) {
 const selected=new Set((s.layer?.items??[]).map(x=>x.id));const observed=new Set();
 for(const item of scenes) {
  need(new Set(item.layers).size===item.layers.length,'SCENE_DUPLICATE_LAYER');
  for(const id of item.layers) {need(selected.has(id),'SCENE_UNSELECTED_LAYER');observed.add(id);}
 }
 return observed;
}
export function audit(body,o,s,post=false) {
 need(o.bodySha===sha256(body),'AUDIT_BODY_HASH_MISMATCH');
 if(post)sceneMap(body,o.scenes);const observedLayers=sceneLayerTrace(s,post?o.scenes:s.scenes);
 need(Array.isArray(o.issues)&&Array.isArray(o.layerCoverage)&&Array.isArray(o.sourceCoverage)&&Array.isArray(o.bodyFacts),'AUDIT_ARRAYS_REQUIRED');
 need(Array.isArray(o.conditionCoverage)&&digest(o.conditionCoverage.map(x=>x.id).sort())===digest(s.requirements.map(x=>x.id).sort()),'CONDITION_COVERAGE_SET_MISMATCH');
 for(const c of o.conditionCoverage){const q=s.requirements.find(x=>x.id===c.id);need(c.expectedEffect===q.expectedEffect&&['SATISFIED','MISSING','CONFLICT','NOT_VERIFIABLE','REPLACED_WITH_GOAL_STRATEGY'].includes(c.verdict)&&hasText(c.observedEffect),'CONDITION_VERDICT_OR_EFFECT_INVALID');
  if(c.verdict==='REPLACED_WITH_GOAL_STRATEGY')need(q.scope==='PROSE_EFFECT'&&q.layerItemId&&o.layerCoverage.some(l=>l.id===q.layerItemId&&l.verdict==='SUPERSEDED'),'NON_LAYER_REQUIREMENT_CANNOT_BE_SUPERSEDED');
  anchor(body,c.actual);}
 need(Array.isArray(o.goalCoverage)&&digest(o.goalCoverage.map(x=>x.id).sort())===digest(s.designGoals.map(x=>x.id).sort()),'GOAL_COVERAGE_SET_MISMATCH');
 const ids=new Set();
 for(const i of o.issues) {
  for(const f of ['issue_id','episode_id','issue_type','severity','operation','expected_effect','observed_effect','deletion_cost','regression_check','review_status','disposition'])need(hasText(i[f]),`ISSUE_FIELD_REQUIRED:${f}`);
  need(!ids.has(i.issue_id)&&i.episode_id===s.request.episodeId,'ISSUE_ID_OR_EPISODE_INVALID');ids.add(i.issue_id);
  need(OPERATIONS.includes(i.operation),'ISSUE_OPERATION_INVALID');need(['OPEN','RESOLVED','RETAINED_WITH_REASON','UNVERIFIED','DESIGN_RETURN'].includes(i.disposition),'ISSUE_DISPOSITION_INVALID');
  anchor(body,i.final_anchor);sourceRef(s,i.source);
  if(i.baseline_anchor?.missing===true)need(hasText(i.baseline_anchor.reason),'MISSING_BASELINE_REASON_REQUIRED');else anchor(s.baseline.text,i.baseline_anchor);
  const old=s.issueLedger?.find(x=>x.issue_id===i.issue_id);
  if(old)for(const key of ['episode_id','issue_type','source','baseline_anchor','operation','expected_effect','deletion_cost','severity'])need(digest(old[key])===digest(i[key]),'ISSUE_IDENTITY_CHANGED:'+key);
  need(Array.isArray(i.scene_ids)&&i.scene_ids.length>0&&i.scene_ids.every(id=>(post?o.scenes:s.scenes).some(v=>v.scene_id===id)),'ISSUE_SCENE_UNKNOWN');
  need((post?o.scenes:s.scenes).some(v=>i.scene_ids.includes(v.scene_id)&&i.final_anchor.start<v.anchor.end&&i.final_anchor.end>v.anchor.start),'ISSUE_ANCHOR_SCENE_DISJOINT');
  need(Array.isArray(i.edit_ids),'ISSUE_EDIT_IDS_REQUIRED');
  const actualEdits=[...(s.candidate?.edits??[]),...s.branches.flatMap(x=>x.edits)];
  need(i.edit_ids.every(id=>actualEdits.some(e=>e.edit_id===id&&e.issueId===i.issue_id)),'ISSUE_EDIT_LINK_INVALID');
  if(post&&s.candidate)need(s.candidate.edits.filter(e=>e.issueId===i.issue_id).every(e=>i.edit_ids.includes(e.edit_id)),'EDIT_ISSUE_RECHECK_LINK_MISSING');
  // A discovered problem cannot be resolved by declaration. Only a tentative current
  // edit or a previously confirmed branch may substantiate a RESOLVED disposition.
  // Edits rejected by loss recheck NEVER satisfy this condition.
  if(i.disposition==='RESOLVED') {
   const validEdits=[...(s.candidate?.edits??[]),...s.branches.filter(b=>b.status==='CONFIRMED').flatMap(b=>b.edits).filter(e=>Object.hasOwn(s.editFootprints??{},e.edit_id))];
   need(i.edit_ids.length>0&&i.edit_ids.some(id=>validEdits.some(e=>e.edit_id===id&&e.issueId===i.issue_id)),'ISSUE_RESOLUTION_WITHOUT_CURRENT_EDIT_EFFECT');
  }
  if(i.disposition==='RETAINED_WITH_REASON')need(i.issue_type==='FUNCTIONAL_REPETITION'&&i.operation==='KEEP','UNRESOLVED_ISSUE_DISGUISED_AS_KEEP');
  if(i.goalTargets!=null){
   need(Array.isArray(i.goalTargets)&&new Set(i.goalTargets).size===i.goalTargets.length&&i.goalTargets.every(id=>s.designGoals.some(g=>g.id===id)),'ISSUE_GOAL_TARGETS_INVALID');
  }
  if(i.layerTargets!=null) {
   need(Array.isArray(i.layerTargets)&&new Set(i.layerTargets).size===i.layerTargets.length,'ISSUE_LAYER_TARGETS_INVALID');
   need(i.layerTargets.every(id=>(s.layer?.items??[]).some(x=>x.id===id)),'ISSUE_UNSELECTED_LAYER_TARGET');
  }
 }
 for(const old of s.issueLedger??[])need(ids.has(old.issue_id),'PRIOR_ISSUE_DROPPED');
 for(const g of o.goalCoverage){
  const target=s.designGoals.find(x=>x.id===g.id);
  need(target&&['ACHIEVED','PARTIAL','MISALIGNED','UNVERIFIED'].includes(g.verdict)&&hasText(g.reason)&&hasText(g.observedReaderEffect),'GOAL_COVERAGE_INVALID');
  anchor(body,g.actual);
  const links=g.issueIds??[];
  need(Array.isArray(links)&&new Set(links).size===links.length,'GOAL_ISSUE_LINK_INVALID');
  const linked=links.map(id=>o.issues.find(i=>i.issue_id===id&&i.goalTargets?.includes(g.id)));
  need(linked.every(Boolean),'GOAL_ISSUE_LINK_NOT_TARGETED');
  if(g.verdict!=='ACHIEVED')need(links.length>0&&linked.some(i=>['OPEN','UNVERIFIED','DESIGN_RETURN'].includes(i.disposition)),'GOAL_GAP_WITHOUT_ACTIONABLE_ISSUE');
  const previous=s.lastAudit?.goalCoverage?.find(x=>x.id===g.id);
  if(post&&previous&&previous.verdict!=='ACHIEVED'&&g.verdict==='ACHIEVED')
   need(linked.some(i=>i.disposition==='RESOLVED'&&i.edit_ids?.some(id=>s.candidate?.edits.some(e=>e.edit_id===id&&e.issueId===i.issue_id))),'GOAL_RECOVERY_WITHOUT_ACTUAL_EDIT');
 }

 const selected=s.layer?.items??[];
 need(digest(o.layerCoverage.map(x=>x.id).sort())===digest(selected.map(x=>x.id).sort()),'LAYER_COVERAGE_SET_MISMATCH');
 verifyV28Review(s,o.v28Review,body);
 for(const x of o.layerCoverage) {
  need(['SATISFIED','SUPERSEDED','UNDERAPPLIED','OVERAPPLIED','DRIFT','NOT_VERIFIABLE'].includes(x.verdict)&&hasText(x.reason),'LAYER_VERDICT_INVALID');
  if(x.verdict==='SUPERSEDED'){
   need(hasText(x.strategyAlternative)&&hasText(x.costAvoided)&&Array.isArray(x.goalIds)&&x.goalIds.length>0&&new Set(x.goalIds).size===x.goalIds.length,'LAYER_SUPERSESSION_RATIONALE_REQUIRED');
   need(x.goalIds.every(id=>s.designGoals.some(g=>g.id===id)&&o.goalCoverage.some(g=>g.id===id&&g.verdict==='ACHIEVED')),'LAYER_SUPERSESSION_GOAL_NOT_ACHIEVED');
   const previous=s.lastAudit?.layerCoverage?.find(p=>p.id===x.id);
   if(post&&previous&&previous.verdict!=='SUPERSEDED')need(s.candidate?.edits.length>0,'LAYER_STRATEGY_CHANGED_WITHOUT_EDIT');
  }
  need(x.expectedEffect===selected.find(i=>i.id===x.id).expectedEffect,'LAYER_EXPECTATION_CHANGED');
  if(x.verdict==='SATISFIED')need(observedLayers.has(x.id),'LAYER_SATISFIED_WITHOUT_SCENE_TRACE');
  anchor(body,x.actual);need(x.reason!==x.actual.quote,'WORD_PRESENCE_NOT_EFFECT_PROOF');
  if(x.verdict==='SATISFIED') {
   const effectScenes=post?o.scenes:s.scenes;
   need(effectScenes.some(sc=>sc.layers.includes(x.id)&&x.actual.start<sc.anchor.end&&x.actual.end>sc.anchor.start),'LAYER_EFFECT_ANCHOR_OUTSIDE_TRACED_SCENE');
  }
  const links=x.issueIds??[];need(Array.isArray(links)&&new Set(links).size===links.length,'LAYER_ISSUE_IDS_INVALID');
  const linked=links.map(id=>o.issues.find(i=>i.issue_id===id && i.layerTargets?.includes(x.id)));
  need(linked.every(Boolean),'LAYER_ISSUE_LINK_NOT_TARGETED');
  if(!['SATISFIED','SUPERSEDED'].includes(x.verdict))
   need(links.length>0&&linked.some(i=>['OPEN','UNVERIFIED','DESIGN_RETURN'].includes(i.disposition)),'LAYER_GAP_WITHOUT_ACTIONABLE_ISSUE');
  const previous=s.lastAudit?.layerCoverage?.find(p=>p.id===x.id);
  if(post&&previous&&previous.verdict!=='SATISFIED'&&x.verdict==='SATISFIED') {
   need(links.length>0&&linked.some(i=>i.disposition==='RESOLVED'&&i.edit_ids?.some(id=>s.candidate?.edits.some(e=>e.edit_id===id&&e.issueId===i.issue_id))),'LAYER_RECOVERY_WITHOUT_ACTUAL_EDIT');
  }
 }
 const prose=o.proseMotion;
 need(prose&&['INTENTIONAL','REWRITE_NEEDED','UNVERIFIED'].includes(prose.verdict)&&hasText(prose.reason)&&Array.isArray(prose.issueIds)&&new Set(prose.issueIds).size===prose.issueIds.length,'PROSE_MOTION_AUDIT_REQUIRED');
 anchor(body,prose.actual);
 const rhythmIssues=prose.issueIds.map(id=>o.issues.find(i=>i.issue_id===id));
 need(rhythmIssues.every(Boolean),'PROSE_MOTION_ISSUE_UNKNOWN');
 if(prose.verdict==='REWRITE_NEEDED')need(rhythmIssues.some(i=>['OPEN','UNVERIFIED'].includes(i.disposition)&&['CUT','MERGE','MOVE','REWRITE','COOL'].includes(i.operation)),'PROSE_REWRITE_WITHOUT_EDIT_PLAN');
 const prevProse=s.lastAudit?.proseMotion;
 if(post&&prevProse?.verdict==='REWRITE_NEEDED'&&prose.verdict==='INTENTIONAL')
  need(prose.issueIds.some(id=>o.issues.some(i=>i.issue_id===id&&i.disposition==='RESOLVED'&&i.edit_ids?.some(editId=>s.candidate?.edits.some(e=>e.edit_id===editId&&e.issueId===id)))),'PROSE_MOTION_RECOVERY_WITHOUT_EDIT');
 const checked=s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT');
 need(digest(o.sourceCoverage.map(x=>x.sourceId).sort())===digest(checked.map(x=>x.id).sort()),'SOURCE_COVERAGE_SET_MISMATCH');
 for(const x of o.sourceCoverage) {
  need(['CHECKED','NOT_VERIFIABLE','CONFLICT'].includes(x.verdict)&&hasText(x.reason),'SOURCE_COVERAGE_VERDICT_INVALID');
  sourceRef(s,x.source);need(x.sourceId===x.source.sourceId,'SOURCE_COVERAGE_ID_MISMATCH');anchor(body,x.actual);
 }
 for(const x of o.bodyFacts) {anchor(body,x.actual);const authority=sourceRef(s,x.source);if(x.verdict==='SUPPORTED')need(FACT_AUTHORITY_KINDS.includes(authority.kind),'BODY_FACT_SELF_AUTHORITY_DENIED');if(x.verdict==='INTERNAL_ONLY')need(s.sourceScope==='MANUSCRIPT_ONLY'&&authority.kind==='PW_BODY','BODY_FACT_INTERNAL_SCOPE_REQUIRED');need(hasText(x.reason)&&['SUPPORTED','UNVERIFIED','NEW_SETTING','INTERNAL_ONLY'].includes(x.verdict),'BODY_FACT_INVALID');}
 need(o.bodyFacts.length>0,'BODY_TO_SOURCE_TRACE_REQUIRED');
 for(const f of ['CONTRADICTION_AUDIT','CHARACTER_VOICE_AUDIT','INERTIA_AUDIT',...(checked.some(x=>['PRIOR_EP','NEXT_EP'].includes(x.kind))?['CONTINUITY_AUDIT']:[])]) {
  const c=o.checks?.[f];need(c&&['CHECKED','UNVERIFIED','REGRESSION'].includes(c.status)&&hasText(c.reason),`CHECK_REQUIRED:${f}`);anchor(body,c.actual);
 }
 return clone(o);
}
export function unresolved(o,sourceScope='EXTERNAL') {return (o.v28Review?.items??[]).some(x=>['NEEDS_EDIT','UNVERIFIED'].includes(x.verdict))|| o.issues.some(x=>['OPEN','UNVERIFIED','DESIGN_RETURN'].includes(x.disposition))||o.goalCoverage.some(x=>x.verdict!=='ACHIEVED')||o.conditionCoverage.some(x=>!['SATISFIED','REPLACED_WITH_GOAL_STRATEGY'].includes(x.verdict))||o.layerCoverage.some(x=>!['SATISFIED','SUPERSEDED'].includes(x.verdict))||o.proseMotion?.verdict!=='INTENTIONAL'||o.sourceCoverage.some(x=>x.verdict!=='CHECKED')||o.bodyFacts.some(x=>x.verdict!=='SUPPORTED'&&!(sourceScope==='MANUSCRIPT_ONLY'&&x.verdict==='INTERNAL_ONLY'))||Object.values(o.checks).some(x=>x.status!=='CHECKED');}
// Preserve the received visible grapheme, not just its UTF-16 code units.
// Combining marks, variation selectors and ZWJ can change a locked character
// while leaving its original code units untouched. Full-body segmentation
// catches transformations on either side of a locked span.
const graphemeSegmenter = new Intl.Segmenter('ja', {granularity:'grapheme'});
function graphemeBoundaries(text) {
 const positions=new Set([0,text.length]);
 for(const {index} of graphemeSegmenter.segment(text))positions.add(index);
 return positions;
}
function requireLockedGraphemeBoundaries(text,lock,boundaries) {
 need(boundaries.has(lock.start)&&boundaries.has(lock.end),
  'LOCK_GRAPHEME_BOUNDARY_CHANGED','STOP_UNSAFE_EDIT');
}
// Locked dialogue is tied to its received occurrence(s), not a global count.
// For legacy requests without a specific baselineAnchor, protect ALL occurrences.
export function baselineLockedSpans(r) {
 const spans=[];const body=r.body;
 const boundaries=graphemeBoundaries(body);
 for(const entry of r.lockedText??[]) {
  const positions=[];
  if(entry.baselineAnchor!=null) {
   anchor(body,entry.baselineAnchor);
   need(entry.baselineAnchor.quote===entry.text,'LOCK_BASELINE_ANCHOR_MISMATCH');
   positions.push(entry.baselineAnchor.start);
  } else {
   for(let offset=0;(offset=body.indexOf(entry.text,offset))!==-1;offset+=1)positions.push(offset);
  }
  need(positions.length>0,'LOCK_NOT_BOUND_TO_BASELINE');
  for(const start of positions) {
   const item={start,end:start+entry.text.length,text:entry.text};
   requireLockedGraphemeBoundaries(body,item,boundaries);
   if(!spans.some(v=>v.start===item.start&&v.end===item.end&&v.text===item.text))spans.push(item);
  }
 }
 return spans.sort((a,b)=>a.start-b.start||a.end-b.end);
}
// Splice-aware provenance: an edit that changes an original locked span is
// forbidden even if another matching string is inserted elsewhere.
export function advanceLockedSpans(before,after,edits,spans) {
 const advanced=[];
 const oldBoundaries=graphemeBoundaries(before),newBoundaries=graphemeBoundaries(after);
 for(const l of spans??[]) {
  need(before.slice(l.start,l.end)===l.text,'LOCK_ORIGIN_STALE','STOP_UNSAFE_EDIT');
  requireLockedGraphemeBoundaries(before,l,oldBoundaries);
  for(const e of edits) {
   const a=e.source_anchor;
   const intersects=a.start===a.end ? l.start<a.start&&a.start<l.end : l.start<a.end&&a.start<l.end;
   need(!intersects,'LOCKED_TEXT_ORIGIN_CHANGED','STOP_UNSAFE_EDIT');
  }
  const delta=e=>e.after.length-(e.source_anchor.end-e.source_anchor.start);
  const start=l.start+edits.filter(e=>e.source_anchor.end<=l.start).reduce((v,e)=>v+delta(e),0);
  const end=l.end+edits.filter(e=>e.source_anchor.start<l.end).reduce((v,e)=>v+delta(e),0);
  need(after.slice(start,end)===l.text,'LOCKED_TEXT_ORIGIN_CHANGED','STOP_UNSAFE_EDIT');
  requireLockedGraphemeBoundaries(after,{start,end},newBoundaries);
  advanced.push({start,end,text:l.text});
 }
 return advanced;
}
// Lossless reflow can shift line offsets, but may not split/mutate a locked span.
function lexicalPositions(text) {
 const positions=[];let start=0;
 const put=end=>{const line=text.slice(start,end);if(line!=='＊')for(let i=start;i<end;i++)positions.push(i);};
 for(const match of text.matchAll(/\r\n|\r|\n/g)) {put(match.index);start=match.index+match[0].length;}
 put(text.length);return positions;
}
// Star provenance is distinct from the lexical projection. A ＊ inside prose
// and an exact standalone ＊ divider are visually identical glyphs, but only
// the latter is dispensable presentation. Their identities must not be traded
// when a locked source character is involved.
function starProvenance(text) {
 const dividerPositions=new Set();let lineStart=0;
 const mark=end=>{if(text.slice(lineStart,end)==='＊')dividerPositions.add(lineStart);};
 for(const m of text.matchAll(/\r\n|\r|\n/g)){mark(m.index);lineStart=m.index+m[0].length;}
 mark(text.length);
 const groups=new Map();let gap=0,skeleton='';
 for(let pos=0;pos<text.length;pos++) {
  const ch=text[pos];
  if(ch==='\r'||ch==='\n')continue;
  if(ch==='＊'){
   if(!groups.has(gap))groups.set(gap,[]);
   groups.get(gap).push({pos,role:dividerPositions.has(pos)?'DIVIDER':'PROSE'});
  }else {skeleton+=ch;gap++;}
 }
 return {groups,skeleton};
}
function isSubsequence(small,big) {
 let j=0;
 for(const item of big)if(j<small.length&&small[j]===item)j++;
 return j===small.length;
}
function verifyLockedStarRoles(before,after,locks) {
 if(!locks.some(l=>l.text.includes('＊')))return;
 const old=starProvenance(before),next=starProvenance(after);
 need(old.skeleton===next.skeleton,'LOCK_REFLOW_STAR_CONTEXT_CHANGED','STOP_UNSAFE_EDIT');
 for(const l of locks){
  if(!l.text.includes('＊'))continue;
  for(const [gap,oldGroup] of old.groups) {
   if(!oldGroup.some(g=>g.role==='PROSE'&&l.start<=g.pos&&g.pos<l.end))continue;
   const newGroup=next.groups.get(gap)??[];
   const oldRoles=oldGroup.map(g=>g.role),newRoles=newGroup.map(g=>g.role);
   // Reflow may insert/delete standalone divider tokens, but not convert a
   // locked prose-star into a divider and quietly bind a different prose-star.
   // When the counts are equal, a different role order has no provable stable
   // origin (a delete-and-reinsert explanation cannot certify identity).
   // When counts differ, accept only a pure add OR a pure remove of DIVIDER
   // tokens, preserving all existing PROSE-star order in the same text gap.
   const compatible = oldRoles.length===newRoles.length
    ? oldRoles.every((v,i)=>v===newRoles[i])
    : oldRoles.length<newRoles.length
      ? isSubsequence(oldRoles,newRoles)
      : isSubsequence(newRoles,oldRoles);
   need(compatible,'LOCK_REFLOW_STAR_ORIGIN_AMBIGUOUS','STOP_UNSAFE_EDIT');
  }
 }
}
export function rebindLockedSpansAfterReflow(before,after,spans) {
 // An unchanged body is always a legal identity reflow, including multiline locks.
 const locks=spans??[];
 const oldBoundaries=graphemeBoundaries(before),newBoundaries=graphemeBoundaries(after);
 for(const l of locks){
  need(before.slice(l.start,l.end)===l.text,'LOCK_ORIGIN_STALE','STOP_UNSAFE_EDIT');
  requireLockedGraphemeBoundaries(before,l,oldBoundaries);
  // A lock may not start/end halfway through CRLF. Treat CRLF as one line-break token.
  need(!(l.start>0&&before[l.start-1]==='\r'&&before[l.start]==='\n')&&
       !(l.end>0&&l.end<before.length&&before[l.end-1]==='\r'&&before[l.end]==='\n'),
       'LOCK_REFLOW_BOUNDARY_UNTRACKABLE','STOP_UNSAFE_EDIT');
 }
 if(before===after)return clone(locks);
 verifyLockedStarRoles(before,after,locks);
 const oldPositions=lexicalPositions(before),newPositions=lexicalPositions(after);const out=[];
 need(oldPositions.length===newPositions.length,'LOCK_REFLOW_LEXICAL_MISMATCH','STOP_UNSAFE_EDIT');
 const reverse=new Map(oldPositions.map((p,i)=>[p,i]));
 for(const l of locks) {
  // Map the locked lexical characters by their original order, never by a fresh
  // global string search. Newlines at either edge are part of the lock too.
  const lexicalInLock=oldPositions.filter(p=>l.start<=p&&p<l.end);
  need(lexicalInLock.length>0,'LOCK_REFLOW_UNTRACKABLE','STOP_UNSAFE_EDIT');
  const a=reverse.get(lexicalInLock[0]),b=reverse.get(lexicalInLock.at(-1));
  need(Number.isInteger(a)&&Number.isInteger(b),'LOCK_REFLOW_POSITION_INVALID','STOP_UNSAFE_EDIT');
  const leading=before.slice(l.start,lexicalInLock[0]);
  const trailing=before.slice(lexicalInLock.at(-1)+1,l.end);
  // Only complete line-break tokens may sit at the edge. A standalone divider
  // or other ignored line is ambiguous, so retain fail-closed behavior there.
  const edgeBreaks=/^(?:(?:\r\n|\r|\n))*$/u;
  need(edgeBreaks.test(leading)&&edgeBreaks.test(trailing),
       'LOCK_REFLOW_BOUNDARY_UNTRACKABLE','STOP_UNSAFE_EDIT');
  const start=newPositions[a]-leading.length,end=newPositions[b]+1+trailing.length;
  need(start>=0&&end>=start&&end<=after.length,'LOCK_REFLOW_POSITION_INVALID','STOP_UNSAFE_EDIT');
  // Do not allow an edge anchor to land on the LF half of a CRLF token.
  need(!(start>0&&after[start-1]==='\r'&&after[start]==='\n')&&
       !(end>0&&end<after.length&&after[end-1]==='\r'&&after[end]==='\n'),
       'LOCK_REFLOW_BOUNDARY_UNTRACKABLE','STOP_UNSAFE_EDIT');
  // This exact slice check preserves every protected byte, including internal,
  // leading, and trailing line breaks. Added/removed breaks outside the lock are fine.
  need(after.slice(start,end)===l.text,'LOCK_REFLOW_CHANGED','STOP_UNSAFE_EDIT');
  requireLockedGraphemeBoundaries(after,{start,end},newBoundaries);
  out.push({start,end,text:l.text});
 }
 return out;
}
export function anchorTouchesChange(a,editSpan) {
 if(editSpan.start===editSpan.end) return a.start<=editSpan.start&&editSpan.start<=a.end;
 return a.start<editSpan.end&&a.end>editSpan.start;
}
export function patches(before,o,s) {
 need(o.baseSha===sha256(before)&&hasText(o.body)&&o.bodySha===sha256(o.body),'EDIT_BODY_HASH_MISMATCH');
 need(Array.isArray(o.edits)&&o.edits.length>0,'EDIT_TRANSACTIONS_REQUIRED');
 let cursor=0,result='';const ids=new Set();
 for(const e of o.edits) {
  // Host edit IDs are untrusted labels, never object-prototype selectors.
  // Reject the legacy prototype mutator before it can reach any evidence map.
  // Ordinary names (constructor, toString etc.) are still valid data IDs.
  need(e.edit_id!=='__proto__','EDIT_ID_RESERVED_PROTO_KEY','STOP_UNSAFE_EDIT');
  need(hasText(e.edit_id)&&!ids.has(e.edit_id)&&!s.branches.some(b=>b.edits.some(x=>x.edit_id===e.edit_id)),'EDIT_ID_INVALID');ids.add(e.edit_id);
  need(OPERATIONS.includes(e.op)&&!['KEEP','DESIGN_RETURN'].includes(e.op),'EDIT_OP_INVALID');
  const issue=s.lastAudit.issues.find(i=>i.issue_id===e.issueId&&i.operation===e.op);
  need(issue,'EDIT_ISSUE_LINK_MISSING');
  need(e.issue_type===issue.issue_type,'EDIT_ISSUE_TYPE_CHANGED');
  anchor(before,e.source_anchor,true);need(e.source_anchor.start>=cursor,'PATCH_OVERLAP_OR_UNSORTED');
  need(e.before===e.source_anchor.quote&&typeof e.after==='string'&&wellFormedUtf16(e.after)&&e.before!==e.after,'PATCH_BEFORE_AFTER_INVALID');
  for(const f of ['issue_type','expected_effect','impact_scope','deletion_cost','reason'])need(hasText(e[f]),`EDIT_FIELD_REQUIRED:${f}`);
  sourceRef(s,e.authority);need(e.authority.sourceId!==s.layer?.source.sourceId||e.factStatus!=='NEW','LAYER_CANNOT_CREATE_FACTS','STOP_UNSAFE_EDIT');
  need(e.factStatus==='EXISTING_MATERIAL_ONLY','NEW_SETTING_DENIED','STOP_UNSAFE_EDIT');
  result+=before.slice(cursor,e.source_anchor.start);const finalStart=result.length;result+=e.after;cursor=e.source_anchor.end;
  anchor(o.body,e.final_anchor,true);need(e.final_anchor.quote===e.after,'EDIT_FINAL_ANCHOR_MISMATCH');
  need(e.final_anchor.start===finalStart,'EDIT_FINAL_OFFSET_MISMATCH');
  if(e.op==='CUT')need(e.after==='','CUT_MUST_REMOVE');
 }
 result+=before.slice(cursor);need(result===o.body,'DIFF_EVIDENCE_MISMATCH');
 // Only original locked occurrences are protected. A NEW identical phrase is legal.
 advanceLockedSpans(before,o.body,o.edits,s.lockedSpans??baselineLockedSpans(s.request));
 need(o.body!==before,'EDIT_WITH_NO_CHANGE');return clone(o.edits);
}
// Capture *displayed grapheme clusters*, not only the bare code-point stream.
// A reflow may change line boundaries and exact standalone separators, but it
// must not turn one visible grapheme into two, or combine two into one.
function displayedGraphemes(text) {
 const dividerPositions=new Set();
 let lineStart=0;
 const mark=end=>{if(text.slice(lineStart,end)==='＊')dividerPositions.add(lineStart);};
 for(const m of text.matchAll(/\r\n|\r|\n/g)) {mark(m.index);lineStart=m.index+m[0].length;}
 mark(text.length);
 const segmenter=new Intl.Segmenter('und',{granularity:'grapheme'});
 const result=[];
 for(const {segment,index} of segmenter.segment(text)) {
  if(/^(?:\r\n|\r|\n)$/u.test(segment))continue;
  if(segment==='＊'&&dividerPositions.has(index))continue;
  result.push(segment);
 }
 return result;
}
// Pre-existing active controls may stay in the manuscript, but ordinary
// editing and reflow cannot silently turn adjacent literal text into a NEW
// control sequence. Bind each active control to its same-line context. Tabs
// and inactive C0 controls retain their older ordered-source guard; they are
// deliberately not broad anchors so a normal word beside a TAB stays editable.
// Existing ZWJ/ZWNJ inside emoji are protected through grapheme provenance.
const activeControl=/[\x08\x1b\x80-\x9f\p{Cf}]/gu;
function controlFrames(text){
 const result=[];
 const graphemes=new Intl.Segmenter('und',{granularity:'grapheme'});
 const units=[...graphemes.segment(text)];
 for(const m of text.matchAll(activeControl)){
  const at=m.index,end=at+m[0].length;
  if(m[0]==='\u200c'||m[0]==='\u200d'){
   // Joiners already inside emoji and complex scripts are ordinary prose
   // assets. Protect their own displayed unit without freezing the whole
   // sentence against unrelated editorial revision.
   const unit=units.find(g=>g.index<=at&&at<g.index+g.segment.length);
   result.push([m[0],unit?.segment??m[0],'JOINER_CLUSTER']);
   continue;
  }
  let left=at,right=end;
  while(left>0&&text[left-1]!=='\r'&&text[left-1]!=='\n')left--;
  while(right<text.length&&text[right]!=='\r'&&text[right]!=='\n')right++;
  result.push([m[0],text.slice(left,at),text.slice(end,right)]);
 }
 return result;
}
export function requireControlFrameStability(before,after){
 const old=controlFrames(before),next=controlFrames(after);
 need(old.length===next.length&&old.every((a,i)=>a.every((v,j)=>v===next[i][j])),
  'CONTROL_SEQUENCE_PROVENANCE_CHANGED','STOP_UNSAFE_EDIT');
}
// Only line endings and an EXACT standalone ＊ line are presentation.
// All incidental whitespace/controls on a divider line remain lexical data and may not be injected.
export const lexical = text => text.replace(/\r\n?/g,'\n').split('\n').filter(l=>l!=='＊').join('');
export function verifyReflowDisplayIntegrity(before,after) {
 need(JSON.stringify(displayedGraphemes(before))===JSON.stringify(displayedGraphemes(after)),
  'VISUAL_REFLOW_GRAPHEME_CHANGED','STOP_UNSAFE_EDIT');
 requireControlFrameStability(before,after);
}
export function reflow(before,after) {need(hasText(after)&&wellFormedUtf16(after)&&lexical(before)===lexical(after),'VISUAL_REFLOW_LEXICAL_CHANGE','STOP_UNSAFE_EDIT');return {beforeSha:sha256(before),afterSha:sha256(after),lexicalSha:sha256(lexical(before)),charactersPreserved:true};}
