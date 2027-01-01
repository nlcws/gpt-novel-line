// Host-facing mechanical transport. Does not decide, read, edit, score or approve prose.
// All actual judgments and replacement text must be supplied by the editorial host.
import {RUNTIME_VERSION, V28_SHA} from './program.js';
import {ACTION_SCHEMA,createEditorJournal,restoreEditorJournal,advanceEditorJournal} from './runtime-engine.js';
import {anchor,clone,digest,hasText,need,sha256,wellFormedUtf16,localV28} from './editorial-evidence.js';

export const HOST_PACKET_SCHEMA='TS90_HOST_WORK_PACKET_v001';
export const HOST_SUBMISSION_SCHEMA='TS90_HOST_SUBMISSION_v001';
export const createWorkbenchJournal=createEditorJournal;
export const openWorkbenchJournal=restoreEditorJournal;
const current=s=>s.candidate??s.confirmed;
const token=s=>digest({schema:HOST_PACKET_SCHEMA,version:RUNTIME_VERSION,snapshotSha:s.snapshotSha,sessionId:s.sessionId,actionId:s.pendingAction?.actionId??null,inputSha:s.pendingAction?.inputSha??null});
function bindValues(s){
 const a=s.pendingAction,p=a.payload,b=current(s);
 return Object.fromEntries(Object.entries({
  bodySha:b?.sha256,baselineSha:s.baseline?.sha256,confirmedSha:s.confirmed?.sha256,candidateSha:s.candidate?.sha256,
  v28Sha:V28_SHA,v28PlanSha:s.v28Plan?.sha256,sourceScope:s.sourceScope,episodeId:s.request.episodeId,
  assignmentSha:p.assignmentSha,selectionSha:s.secondPass?.selection?.sha256,possibilityMapSha:s.possibility?.map?.sha256,
  possibilityFirstPassBodySha:s.possibility?.map?.bodySha,artifactSha:s.artifact?.sha256,reportSha:s.artifact?.reportSha,
  coreToKeep:s.request.coreToKeep??null,goalIds:s.designGoals?.map(x=>x.id)
 }).filter(([,v])=>v!==undefined));
}
// Materialize text once per hash. Source IDs remain separate even when contents
// are identical. No text is discarded, shortened, or replaced by a summary.
function packetFromSession(s){
 need(s.pendingAction,'WORKBENCH_NO_PENDING_ACTION');
 const a=s.pendingAction, materials=Object.create(null),index=[];
 function ref(text){
  const id=sha256(text);
  need(!Object.hasOwn(materials,id)||materials[id]===text,'MATERIAL_HASH_COLLISION');
  materials[id]=text;
  return {$material:id,utf16Length:text.length,utf8Bytes:Buffer.byteLength(text,'utf8')};
 }
 for(const x of s.sources)index.push({id:x.id,kind:x.kind,status:x.status,sha256:x.sha256??null,material:x.status==='MACHINE_BYTES_PRESENT'?ref(x.text):null});
 const bodyRefs={baseline:s.baseline?.text!=null?ref(s.baseline.text):null,confirmed:s.confirmed?.text!=null?ref(s.confirmed.text):null,current:current(s)?.text!=null?ref(current(s).text):null};
 function pack(v){
  if(typeof v==='string'&&(Buffer.byteLength(v,'utf8')>=2048||Object.hasOwn(materials,sha256(v))))return ref(v);
  if(Array.isArray(v))return v.map(pack);
  if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,pack(x)]));
  return v;
 }
 const packet={schema:HOST_PACKET_SCHEMA,packetToken:token(s),runtimeVersion:RUNTIME_VERSION,sessionId:s.sessionId,state:s.state,actionId:a.actionId,inputSha:a.inputSha,actionType:a.actionType,episodeId:a.episodeId,skills:a.skills,scope:a.sourceScope,bindings:bindValues(s),bodyRefs,sourceIndex:index,
  payload:pack(a.payload),
  masterLayer:s.route==='FINAL_EDIT'?{role:'RESIDENT_V28_PROSE_MASTER_NOT_STORY_AUTHORITY',sha256:V28_SHA,policy:s.v28Policy,material:ref(localV28())}:null,
  // Materialized facts for all current obligations; not an instruction to attest.
  context:pack({requirements:s.requirements,designGoals:s.designGoals,scenes:s.scenes,priorAudit:s.lastAudit,issueLedger:s.issueLedger??[],secondPass:s.secondPass,possibility:s.possibility,layer:s.layer,v28Plan:s.v28Plan,branches:s.branches.map(x=>({id:x.id,status:x.status,sha256:x.sha256,edits:x.edits})),lockedSpans:s.lockedSpans,preparedArtifact:s.artifact,requestScope:{sourcePolicy:s.request.sourcePolicy??'AVAILABLE_ONLY',continuityScope:s.request.continuityScope??'AVAILABLE_SCOPE',fixedTitle:s.request.fixedTitle??null,coreToKeep:s.request.coreToKeep??null}}),
  instructions:'Read referenced full text and sources. Return explicit host judgments as output. $anchor/$bind are mechanical references only. No automatic semantic PASS. Material files are exact UTF-8, named by SHA256.'};
 return {packet:clone(packet),materials};
}
export function makeHostPacket(journal){return packetFromSession(restoreEditorJournal(journal));}
function textFor(s,spec){
 if(spec.scope==='CURRENT')return current(s)?.text;
 if(spec.scope==='BASELINE')return s.baseline?.text;
 if(spec.scope==='CONFIRMED')return s.confirmed?.text;
 if(spec.scope==='SOURCE'){
  const item=s.sources.find(x=>x.id===spec.sourceId&&x.status==='MACHINE_BYTES_PRESENT');
  need(item,'WORKBENCH_SOURCE_NOT_AVAILABLE');return item.text;
 }
 need(false,'WORKBENCH_ANCHOR_SCOPE_INVALID');
}
function findPosition(text,quote,occurrence){
 need(typeof quote==='string'&&quote.length>0,'WORKBENCH_ANCHOR_QUOTE_REQUIRED');
 if(occurrence!=null)need(Number.isSafeInteger(occurrence)&&occurrence>0,'WORKBENCH_ANCHOR_OCCURRENCE_INVALID');
 let at=text.indexOf(quote),count=0,chosen=-1;
 while(at!==-1){count++;if(count===(occurrence??1))chosen=at;
  if(occurrence==null&&count>1)need(false,'WORKBENCH_ANCHOR_AMBIGUOUS');
  at=text.indexOf(quote,at+1);
 }
 need(chosen>=0,'WORKBENCH_ANCHOR_NOT_FOUND');return chosen;
}
function resolveAnchor(s,spec){
 need(spec&&typeof spec==='object'&&!Array.isArray(spec),'WORKBENCH_ANCHOR_SPEC_INVALID');
 const text=textFor(s,spec);need(typeof text==='string','WORKBENCH_ANCHOR_TEXT_UNAVAILABLE');
 let start,end;
 if(Object.hasOwn(spec,'start')||Object.hasOwn(spec,'end')){
  need(Number.isSafeInteger(spec.start)&&Number.isSafeInteger(spec.end),'WORKBENCH_ANCHOR_RANGE_REQUIRED');
  need(!Object.hasOwn(spec,'from')&&!Object.hasOwn(spec,'to')&&!Object.hasOwn(spec,'occurrence'),'WORKBENCH_ANCHOR_MIXED_MODES');
  start=spec.start;end=spec.end;
 }else if(Object.hasOwn(spec,'from')||Object.hasOwn(spec,'to')){
  need(!Object.hasOwn(spec,'quote')&&!Object.hasOwn(spec,'occurrence'),'WORKBENCH_ANCHOR_MIXED_MODES');
  // Explicit inclusive first marker / exclusive following marker, or document
  // boundary 0 / "END". No interpolation or approximate matching.
  const position=(v,which)=>{
   if(v===0&&which==='start')return 0;
   if(v==='END'&&which==='end')return text.length;
   need(v&&typeof v==='object','WORKBENCH_SPAN_BOUNDARY_REQUIRED');
   return findPosition(text,v.quote,v.occurrence);
  };
  start=position(spec.from,'start');end=position(spec.to,'end');
 }else{start=findPosition(text,spec.quote,spec.occurrence);end=start+spec.quote.length;}
 const quote=text.slice(start,end);
 if(Object.hasOwn(spec,'quote'))need(quote===spec.quote,'WORKBENCH_ANCHOR_QUOTE_MISMATCH');
 return anchor(text,{start,end,quote},true);
}
function setMechanical(obj,key,value){
 need(value!==undefined,'WORKBENCH_BINDING_UNAVAILABLE:'+key);
 if(Object.hasOwn(obj,key))need(digest(obj[key])===digest(value),'WORKBENCH_BINDING_MISMATCH:'+key);
 else Object.defineProperty(obj,key,{value,enumerable:true,writable:true,configurable:true});
}
function derivePatch(s,o){
 const before=current(s).text;need(Array.isArray(o.edits)&&o.edits.length>0,'WORKBENCH_EXPLICIT_EDITS_REQUIRED');
 let cursor=0,result='';
 for(const e of o.edits){
  anchor(before,e.source_anchor,true);need(e.source_anchor.start>=cursor,'WORKBENCH_PATCH_UNSORTED_OR_OVERLAPPING');
  need(typeof e.after==='string'&&wellFormedUtf16(e.after),'WORKBENCH_REPLACEMENT_TEXT_REQUIRED');
  setMechanical(e,'before',e.source_anchor.quote);
  result+=before.slice(cursor,e.source_anchor.start);
  const start=result.length;result+=e.after;cursor=e.source_anchor.end;
  setMechanical(e,'final_anchor',{start,end:result.length,quote:e.after});
 }
 result+=before.slice(cursor);
 setMechanical(o,'body',result);setMechanical(o,'baseSha',sha256(before));setMechanical(o,'bodySha',sha256(result));
}
export function compileHostOutput(s,submission){
 need(s.pendingAction,'WORKBENCH_NO_PENDING_ACTION');
 const input=clone(submission);
 need(input?.schema===HOST_SUBMISSION_SCHEMA&&input.packetToken===token(s),'WORKBENCH_STALE_OR_WRONG_PACKET');
 need(Object.keys(input).sort().join(',')==='output,packetToken,schema','WORKBENCH_SUBMISSION_FIELDS_INVALID');
 const values=bindValues(s);
 function resolve(v){
  if(Array.isArray(v))return v.map(resolve);
  if(v&&typeof v==='object'){
   if(Object.hasOwn(v,'$anchor')){need(Object.keys(v).length===1,'WORKBENCH_ANCHOR_WRAPPER_INVALID');return resolveAnchor(s,v.$anchor);}
   if(Object.hasOwn(v,'$bind')){
    need(Object.keys(v).length===1&&typeof v.$bind==='string','WORKBENCH_BIND_WRAPPER_INVALID');
    if(v.$bind==='body'){need(current(s),'WORKBENCH_BODY_UNAVAILABLE');return current(s).text;}
    need(Object.hasOwn(values,v.$bind),'WORKBENCH_UNKNOWN_BINDING');return clone(values[v.$bind]);
   }
   return Object.fromEntries(Object.entries(v).map(([k,d])=>[k,resolve(d)]));
  }
  return v;
 }
 const o=resolve(input.output);
 need(o&&typeof o==='object'&&!Array.isArray(o),'WORKBENCH_OUTPUT_OBJECT_REQUIRED');
 const a=s.pendingAction,p=a.payload,type=a.actionType;
 // Do not synthesize read, decision, reason, status, verdict, coverage, issue,
 // challenger or edit content. Mechanical identifiers may be populated.
 if(o.control!=='HOLD'&&o.control!=='STOP'){
  if(type==='EDIT_PATCH')derivePatch(s,o);
  else if(type==='VISUAL_REFLOW'){
   need(typeof o.body==='string','WORKBENCH_REFLOW_BODY_REQUIRED');
   setMechanical(o,'baseSha',values.bodySha);setMechanical(o,'bodySha',sha256(o.body));
  }else if(type!=='CONSULT')setMechanical(o,'bodySha',values.bodySha);
  if(type==='SOURCE_PRECHECK'&&Array.isArray(o.reads))for(const read of o.reads){
   const src=s.sources.find(x=>x.id===read.sourceId&&x.status==='MACHINE_BYTES_PRESENT');
   need(src&&read.status==='HOST_ATTESTED_READ'&&hasText(read.note),'WORKBENCH_EXPLICIT_READ_ATTESTATION_REQUIRED');
   setMechanical(read,'sha256',src.sha256);setMechanical(read,'start',0);setMechanical(read,'end',src.text.length);
  }
  if(type==='WHOLE_TEXT_SCENE_MAP'&&o.v28ProsePlan){
   setMechanical(o.v28ProsePlan,'bodySha',values.bodySha);setMechanical(o.v28ProsePlan,'v28Sha',V28_SHA);
  }
  if(['ISSUE_AND_EFFECT_AUDIT','POST_EDIT_RECHECK','SECOND_PASS_AUDIT','POST_REFLOW_EVIDENCE_REBIND'].includes(type)){
   if(o.v28Review){setMechanical(o.v28Review,'bodySha',values.bodySha);setMechanical(o.v28Review,'planSha',values.v28PlanSha);}
   if(Array.isArray(o.conditionCoverage))for(const c of o.conditionCoverage){
    const r=s.requirements.find(q=>q.id===c.id);need(r,'WORKBENCH_UNKNOWN_CONDITION');setMechanical(c,'expectedEffect',r.expectedEffect);
   }
   if(Array.isArray(o.layerCoverage))for(const c of o.layerCoverage){
    const r=s.layer?.items.find(q=>q.id===c.id);need(r,'WORKBENCH_UNKNOWN_LAYER');setMechanical(c,'expectedEffect',r.expectedEffect);
   }
   if(Array.isArray(o.issues))for(const i of o.issues)setMechanical(i,'episode_id',values.episodeId);
   if(o.outcomeComparison){
    setMechanical(o.outcomeComparison,'previousSha',values.confirmedSha);setMechanical(o.outcomeComparison,'baselineSha',values.baselineSha);setMechanical(o.outcomeComparison,'candidateSha',values.candidateSha);
   }
  }
  if(['SECOND_PASS_POSSIBILITY_MAP','SECOND_PASS_SELECT'].includes(type))setMechanical(o,'baselineSha',values.baselineSha);
  if(type==='SECOND_PASS_SELECT'&&s.possibility.enabled)setMechanical(o,'possibilityMapSha',values.possibilityMapSha);
  if(type==='SECOND_PASS_AUDIT'){
   setMechanical(o,'selectionSha',values.selectionSha);
   if(o.pathOutcome)setMechanical(o.pathOutcome,'mapSha',values.possibilityMapSha);
  }
  if(type==='SURFACE_JUDGMENT'||type==='DISPLAY_STYLE_AUDIT'){
   setMechanical(o,'assignmentSha',values.assignmentSha);
   if(type==='DISPLAY_STYLE_AUDIT')setMechanical(o,'profileId',p.assignment.profileId);
   const rows=type==='SURFACE_JUDGMENT'?o.decisions:o.windows;
   if(Array.isArray(rows))for(const d of rows){
    const w=p.assignment.windows.find(x=>x.id===(type==='SURFACE_JUDGMENT'?d.windowId:d.id));
    need(w,'WORKBENCH_UNKNOWN_WINDOW');setMechanical(d,'windowSha',w.sha256);
   }
  }
  if(type==='INDEPENDENT_REVIEW_BOUNDARY'){
   if(o.mode==='EDITOR_FINAL_JUDGMENT'){
    setMechanical(o,'baselineSha',values.baselineSha);setMechanical(o,'finalSha',values.bodySha);
   }
   const l=o.literaryAutonomy;
   if(l){
    setMechanical(l,'bodySha',values.bodySha);setMechanical(l,'baselineSha',values.baselineSha);setMechanical(l,'sourceScope',values.sourceScope);
    for(const t of l.alternatives??[]){
     if(t.evidenceLevel==='EXCERPT_TRIAL'){
      need(typeof t.trialText==='string'&&['BASELINE','CURRENT'].includes(t.trialBase),'WORKBENCH_EXPLICIT_TRIAL_REQUIRED');
      setMechanical(t,'trialSha',sha256(t.trialText));setMechanical(t,'trialBaseSha',t.trialBase==='BASELINE'?values.baselineSha:values.bodySha);
     }else if(t.evidenceLevel==='FULL_VARIANT'){
      need(typeof t.variantText==='string','WORKBENCH_EXPLICIT_VARIANT_REQUIRED');setMechanical(t,'variantSha',sha256(t.variantText));
     }
    }
    if(l.maximumValueResponsibility){
     const mv=l.maximumValueResponsibility,t=l.alternatives?.find(x=>x.method===mv.challengerMethod&&x.evidenceLevel===mv.challengerEvidenceLevel);
     need(t,'WORKBENCH_CHALLENGER_NOT_FOUND');setMechanical(mv,'challengerSha',t.trialSha??t.variantSha);
    }
   }
   if(o.possibilityFinalReview){
    setMechanical(o.possibilityFinalReview,'mapSha',values.possibilityMapSha);
    setMechanical(o.possibilityFinalReview,'firstPassBodySha',values.possibilityFirstPassBodySha);
    setMechanical(o.possibilityFinalReview,'finalBodySha',values.bodySha);
   }
  }
  if(type==='FINAL_TERMINAL_AUDIT'){
   setMechanical(o,'artifactSha',values.artifactSha);setMechanical(o,'reportSha',values.reportSha);
   // preservedCore and residue remain explicit semantic host attestations.
  }
 }
 return {schema:ACTION_SCHEMA,runtimeVersion:RUNTIME_VERSION,sessionId:a.sessionId,actionId:a.actionId,actionType:a.actionType,inputSha:a.inputSha,episodeId:a.episodeId,output:o,outputSha:digest(o)};
}
export function submitHostPacket(journal,submission,checkView=null){
 return advanceEditorJournal(journal,s=>{
  if(checkView)checkView(packetFromSession(s));
  return {kind:'HOST_RESULT',result:compileHostOutput(s,submission)};
 });
}
