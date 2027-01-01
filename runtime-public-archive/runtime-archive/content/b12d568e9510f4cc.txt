import {RUNTIME_VERSION,PACKAGE_VERSION,SKILLS,BOOT_READ_ORDER,AUTHORITY_ORDER,MODEL_FIRST_EDITORIAL_CHARTER} from './program.js';
import {sha256,digest,clone,hasText,need,anchor,localV28,sourcePreflight,layerContract,sceneMap,audit,unresolved,patches,reflow,sourceRef,sceneLayerTrace,REQUIREMENT_AUTHORITY_KINDS,wellFormedUtf16,lexical,safeDeliveryLabel,baselineLockedSpans,advanceLockedSpans,rebindLockedSpansAfterReflow,anchorTouchesChange,requireControlFrameStability,verifyReflowDisplayIntegrity} from './editorial-evidence.js';
export const SESSION_SCHEMA='TS90_CONVERGED_SESSION_v001';
export const ACTION_SCHEMA='TS90_CONVERGED_HOST_ACTION_v001';
import {SECOND_PASS_METHODS,freezeSecondPassSelection,validateSecondPassAudit} from './second-pass-selector.js';
import {POSSIBILITY_MODES,freezePossibilityMap,checkPossibilitySelector,checkPossibilityAudit,checkPossibilityFinalReview} from './possibility-map.js';
import {resolveV28Policy,requiresV28ProsePlan,freezeV28Plan} from './v28-default-application.js';
import {surfaceAssignment,assessSurface,verifySurfaceReopenIssues} from './surface-judgment.js';
import {DISPLAY_PROFILE,displayAssignment,assessDisplay} from './display-discipline.js';
import {freezeSeriesDisplayLayer} from './series-display-layer.js';
import {checkLiteraryAutonomy,AUTONOMY_METHODS} from './literary-autonomy.js';

export function resolveIntent(r) {
 const known=['BOOT','CONSULT','DIAGNOSE_ONLY','LIGHT_PROOFREAD','FINAL_EDIT','TITLE_ONLY'];
 if(r.intent!=null){need(known.includes(r.intent),'UNKNOWN_INTENT');return r.intent;}
 const t=r.command??'';need(typeof t==='string','COMMAND_TEXT_REQUIRED');
 if(!t.trim()||/^(起動|boot)[。！!\s]*$/iu.test(t))return 'BOOT';
 if(/相談|説明|解説|とは|違い|もし|仮に|まだ|しない|不要|できる|場合|[「『].*[」』]/u.test(t))return 'CONSULT';
 if(/^(?:全文を)?(?:本格最終編集|統括文芸編集|フル修正)(?:してください|して|でお願い|で通して)?[。！!\s]*$/u.test(t))return 'FINAL_EDIT';
 if(/^(?:診断|検査)(?:してください|して|のみ)?[。！!\s]*$/u.test(t))return 'DIAGNOSE_ONLY';
 if(/^(?:軽校正|誤字校正)(?:してください|して)?[。！!\s]*$/u.test(t))return 'LIGHT_PROOFREAD';
 if(/^タイトル(?:を決めて|決定)[。！!\s]*$/u.test(t))return 'TITLE_ONLY';
 return 'AMBIGUOUS';
}
const current=s=>s.candidate??s.confirmed;
const body=s=>current(s)?.text??'';
// Distinct from CR/LF: keep their existing route-specific handling unchanged.
// Includes C0/C1 except CR/LF, all Unicode Cf and explicit Unicode
// paragraph/line separators. Existing source material is not sanitized.
const unsafeNewBodyControls=/[\x00-\x09\x0b\x0c\x0e-\x1f\x7f-\x9f\u2028\u2029\p{Cf}]/u;
const protectedControlSequence=text=>[...text.matchAll(/[\x00-\x09\x0b\x0c\x0e-\x1f\x7f-\x9f\u2028\u2029\p{Cf}]/gu)].map(x=>x[0]).join('');
function stop(s,status,reason) {s.state=status;s.pendingAction=null;s.reason=reason;s.artifact=null;s.delivery=null;return s;}
function checkedSkillDependencies(s,skills) {
 const satisfied=new Set();
 if(s.readCoverage.length===s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT').length&&s.baseline)satisfied.add('SOURCE_PRECHECK');
 if(s.scenes.length)satisfied.add('WHOLE_TEXT_SCENE_MAP');
 if(s.secondPass?.selection)satisfied.add('SECOND_PASS_SELECT');
 if(s.possibility?.map)satisfied.add('SECOND_PASS_POSSIBILITY_MAP');
 for(const key of Object.keys(s.lastAudit?.checks??{}))satisfied.add(key);
 if(s.lastAudit?.layerCoverage)satisfied.add('LAYERS_REVERSE_TRACE');
 if(s.candidate||s.branches.length)satisfied.add('EDIT_PATCH');
 if(s.surfaceJudgment?.verdict==='INTENTIONAL')satisfied.add('SURFACE_JUDGMENT');
 if(s.displayReview?.verdict==='PASS')satisfied.add('DISPLAY_STYLE_AUDIT');
 if(s.title)satisfied.add('TITLE_DECISION');if(s.reflowEvidence)satisfied.add('VISUAL_REFLOW');if(s.review)satisfied.add('INDEPENDENT_REVIEW_BOUNDARY');
 if(s.route==='TITLE_ONLY'&&s.request.bodyFinal===true)satisfied.add('WHOLE_TEXT_SCENE_MAP');
 for(const skill of skills) {
  need(Object.hasOwn(SKILLS,skill),'UNKNOWN_SKILL');
  for(const dep of SKILLS[skill])need(satisfied.has(dep)||skills.includes(dep),`SKILL_DEPENDENCY_MISSING:${skill}:${dep}`);
 }
 return skills;
}
function action(s,type,skills,payload={}) {
 checkedSkillDependencies(s,skills);
 const context={body:body(s),bodySha:sha256(body(s)),sourceHashes:s.sources.map(x=>({id:x.id,status:x.status,sha256:x.sha256??null})),sourcePolicy:s.request.sourcePolicy??'AVAILABLE_ONLY',sourceScope:s.sourceScope??'NOT_APPLICABLE',continuityScope:s.request.continuityScope??'AVAILABLE_SCOPE',historySha:digest(s.events),...payload};
 if(s.route==='FINAL_EDIT')context.effectiveEditorialPolicies=s.effectiveEditorialPolicies;
 if(s.route==='FINAL_EDIT')context.literaryAutonomyDecision={policy:s.literaryAutonomyPolicy,contract:'source/LITERARY_AUTONOMY_DECISION_CONTRACT_v001.md',methods:AUTONOMY_METHODS,authorityBoundary:'ARTISTIC_MEANS_CAN_CHANGE_CANON_FACTS_CANNOT',maximumValueResponsibilityRequired:true,challengerTrialRequired:true};
 if(s.route==='FINAL_EDIT')context.modelFirstEditorialPolicy={contract:MODEL_FIRST_EDITORIAL_CHARTER,qualityAuthority:'CURRENT_HOST_MODEL_WITH_EDITORIAL_RESPONSIBILITY',objective:'MAXIMUM_ATTAINABLE_WORK_NOT_LOWEST_RISK',writingPolicy:'WORK_SPECIFIC_LITERARY_JUDGMENT_WITH_SHARED_PRESENTATION_GRAMMAR',sourceMaterialPolicy:'BASELINE_AND_MATERIAL_NOT_PREFERRED; REUSE_RECOMPOSE_COMPARE_LOSS',riskPolicy:'RISK_IS_DISCLOSED_AND_EVALUATED_NOT_A_VETO',challengerPolicy:'ONE_REAL_NONSELECTED_FULL_VARIANT_OR_EXCERPT_TRIAL_REQUIRED',softLossPolicy:'MAY_BE_ACCEPTED_WITH_EXPLICIT_LOSS_AND_COMPENSATING_GAIN',hardBoundaryPolicy:'CANON_CAUSALITY_AND_CONTINUITY_REMAIN_BINDING',editorialResponsibility:'HOST_OWNS_CHOICE_AND_TRADEOFFS',finalJudge:'HOST_EXPLICIT_PASS_OR_HOLD_USER_FINAL_EVALUATOR_AND_ADOPTER',versionLine:'v002.x'};
 if(s.route==='FINAL_EDIT')context.proseLayerControl={residentV28:'source/話レイヤー_v28_AI_NATIVE_CURRENT.md',v28Sha:s.v28Policy?.v28Sha??null,policy:s.v28Policy,episodeApplication:s.layer?.activation??null,manuscriptPlan:s.v28Plan??null,doNotInventEpisodeSelection:true};
 const inputSha=digest(context);const a={schema:ACTION_SCHEMA,runtimeVersion:RUNTIME_VERSION,sessionId:s.sessionId,episodeId:s.request.episodeId??null,sequence:s.events.length,actionType:type,inputSha,sourceScope:s.sources.map(x=>x.id),skills,expectedEvidence:type,outputContract:'See source/CONVERGED_EDITOR_CONTRACT.md',payload:context};
 a.actionId='TS90A-'+digest(a).slice(0,32);s.pendingAction=a;s.state=type;return s;
}
function initialize(request) {
 const r=clone(request);need(r&&typeof r==='object'&&!Array.isArray(r),'REQUEST_OBJECT_REQUIRED');
 const s={schema:SESSION_SCHEMA,runtimeVersion:RUNTIME_VERSION,packageVersion:PACKAGE_VERSION,request:r,requestSha:digest(r),sessionId:'TS90C-'+digest(r).slice(0,32),route:null,state:'BOOT',events:[],sources:[],layer:null,v28Policy:null,v28Plan:null,baseline:null,confirmed:null,candidate:null,branches:[],scenes:[],lastAudit:null,readCoverage:[],iteration:0,iterationBudget:r.iterationBudget??6,pendingAction:null,reason:null,title:null,surfaceJudgment:null,surfacePending:null,displayPolicy:null,seriesDisplayLayer:null,displayReview:null,displayAttempts:0,reflowEvidence:null,review:null,artifact:null};
 s.literaryAutonomy=null;s.literaryAutonomyPolicy=null;s.requirements=[];s.designGoals=[];s.lightOrigins=null;s.pendingLightOrigins=null;s.pendingResolutionInvalidations=[];s.editFootprints={};s.pendingEditFootprints=null;s.lockedSpans=[];s.pendingLockedSpans=null;
 try {
  // Route detection is also untrusted input validation. Keep it inside the
  // replayable session boundary so unknown intents yield hashed STOP records.
  s.route=resolveIntent(r);
 need(r.secondPassPolicy==null||r.secondPassPolicy==='OFF'||r.secondPassPolicy==='ADAPTIVE','SECOND_PASS_POLICY_INVALID');
 need(r.possibilityPolicy==null||r.possibilityPolicy==='OFF'||r.possibilityPolicy==='DIVERSE','POSSIBILITY_POLICY_INVALID');
 need(r.literaryAutonomyPolicy==null||r.literaryAutonomyPolicy==='REQUIRED'||(r.literaryAutonomyPolicy==='OFF'&&s.route!=='FINAL_EDIT'),'LITERARY_AUTONOMY_POLICY_REQUIRED_IN_V002_12');
 need(r.surfacePolicy==null||['CONVERGED','OFF'].includes(r.surfacePolicy),'SURFACE_POLICY_INVALID');
 need(r.displayPolicy==null||['UNIFIED','OFF'].includes(r.displayPolicy),'DISPLAY_POLICY_INVALID');
 // A new FINAL_EDIT must not silently skip the entire second pass merely
 // because the caller omitted optional switches. This also protects the
 // possibility comparison. Explicit OFF remains only for second-pass compatibility.
 const finalEdit=s.route==='FINAL_EDIT';
 const effectiveSecondPass=r.secondPassPolicy??(finalEdit?'ADAPTIVE':'OFF');
 const effectivePossibility=r.possibilityPolicy??(finalEdit&&effectiveSecondPass==='ADAPTIVE'?'DIVERSE':'OFF');
 need(effectivePossibility!=='DIVERSE'||(effectiveSecondPass==='ADAPTIVE'&&finalEdit),'POSSIBILITY_REQUIRES_ADAPTIVE_FINAL_EDIT');
 need(effectiveSecondPass!=='ADAPTIVE'||finalEdit,'SECOND_PASS_REQUIRES_FINAL_EDIT');
 s.secondPass={enabled:effectiveSecondPass==='ADAPTIVE',phase:'FIRST_PASS',selection:null,audit:null};
 s.possibility={enabled:effectivePossibility==='DIVERSE',map:null,selection:null,audit:null,finalReview:null};
 s.literaryAutonomyPolicy=finalEdit?'REQUIRED':'OFF';
 s.effectiveEditorialPolicies={literaryAutonomyPolicy:s.literaryAutonomyPolicy,maximumValueResponsibilityPolicy:finalEdit?'REQUIRED':'OFF',secondPassPolicy:effectiveSecondPass,possibilityPolicy:effectivePossibility,
  selection:r.secondPassPolicy==null&&r.possibilityPolicy==null?'DEFAULT_FOR_ROUTE':'REQUEST_OVERRIDE'};
  s.surfacePolicy=r.surfacePolicy??(finalEdit?'CONVERGED':'OFF');
  s.displayPolicy=r.displayPolicy??(finalEdit?'UNIFIED':'OFF');
  need(!r.seriesDisplayLayer||r.seriesId,'SERIES_DISPLAY_ID_REQUIRED');
  if(finalEdit&&r.seriesId){
   need(s.displayPolicy==='UNIFIED','SERIES_DISPLAY_CANNOT_SKIP_SHARED_PROFILE','HOLD_MISSING_SOURCE');
   need(r.seriesDisplayLayer!=null,'SERIES_DISPLAY_LAYER_MISSING','HOLD_MISSING_SOURCE');
   s.seriesDisplayLayer=freezeSeriesDisplayLayer(r.seriesId,r.seriesDisplayLayer,DISPLAY_PROFILE);
  } else if(r.seriesId!=null||r.seriesDisplayLayer!=null){
   need(false,'SERIES_DISPLAY_REQUIRES_FINAL_EDIT','STOP_UNSAFE_EDIT');
  }
  s.mode=s.route==='FINAL_EDIT'?'CONVERGED_FINAL_EDITOR':s.route;
  localV28();
  need(Number.isSafeInteger(s.iterationBudget)&&s.iterationBudget>=1&&s.iterationBudget<=100,'ITERATION_BUDGET_INVALID');
  if(s.route==='BOOT')return stop(s,'WAIT_FOR_RECEIVABLE_TEXT','BOOT_DOES_NOT_EDIT');
  if(s.route==='AMBIGUOUS')return stop(s,'WAIT_FOR_EXPLICIT_INTENT','EXPLICIT_INTENT_REQUIRED');
  if(s.route==='CONSULT')return action(s,'CONSULT',[],{command:r.command??'',editAllowed:false});
  for(const key of ['workTitle','partLabel','episodeId','fixedTitle']){
    if(r[key]!=null)need(safeDeliveryLabel(r[key]),'UNSAFE_DELIVERY_LABEL:'+key,'STOP_UNSAFE_EDIT');
   }
   need(hasText(r.body),'BODY_NOT_RECEIVED','WAIT_FOR_RECEIVABLE_TEXT');need(wellFormedUtf16(r.body),'BODY_UTF16_INVALID','STOP_UNSAFE_EDIT');need(hasText(r.episodeId),'EPISODE_SCOPE_REQUIRED','HOLD_MISSING_SOURCE');
  need(r.canonical!==false&&r.quarantine!==true&&r.unsaved!==true&&r.degraded!==true&&!['STOP_BEFORE_TEXT','FAILED_TEXT_QUARANTINE','DEGRADED_REPORT_ONLY'].includes(r.writerState),'QUARANTINED_INPUT_DENIED','STOP_UNSAFE_EDIT');
  need(['AVAILABLE_ONLY','STRICT_PACK'].includes(r.sourcePolicy??'AVAILABLE_ONLY'),'SOURCE_POLICY_INVALID');
  need(['SERIES_CONTEXT','EPISODE_ONLY','AVAILABLE_SCOPE'].includes(r.continuityScope??'AVAILABLE_SCOPE'),'CONTINUITY_SCOPE_INVALID');
  s.baseline={id:'BASELINE',text:r.body,sha256:sha256(r.body),status:'IMMUTABLE_INPUT'};
  s.confirmed={id:'CONFIRMED_0',parentId:'BASELINE',text:r.body,sha256:sha256(r.body),status:'RECEIVED_NOT_QUALITY_APPROVED'};
  s.sources=sourcePreflight(r,s.route==='FINAL_EDIT');s.lockedSpans=baselineLockedSpans(r);
  s.sourceScope=s.sources.some(x=>['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN','PRIOR_EP','NEXT_EP'].includes(x.kind)&&x.status==='MACHINE_BYTES_PRESENT')?'EXTERNAL':'MANUSCRIPT_ONLY';
  if(s.route==='FINAL_EDIT'){
   if(r.layerContract!=null)need(s.sources.some(x=>x.kind==='EP_LAYER'&&x.status==='MACHINE_BYTES_PRESENT'),'LAYER_SOURCE_NOT_PRESENT','HOLD_MISSING_SOURCE');
   // Episode-specific selections are distinct from the resident v28 default ON.
   need(r.layerContract!=null||!s.sources.some(x=>x.kind==='EP_LAYER'&&x.status==='MACHINE_BYTES_PRESENT'),'PRESENT_LAYER_CONTRACT_MISSING','HOLD_MISSING_SOURCE');
   if(r.layerContract!=null)s.layer=layerContract(r,s.sources);
   s.v28Policy=resolveV28Policy(r,s.layer);
  }
  if(s.route==='TITLE_ONLY')need(r.bodyFinal===true&&hasText(r.coreToKeep),'TITLE_REQUIRES_FINAL_BODY_AND_CORE','HOLD_MISSING_SOURCE');
  if(s.route==='LIGHT_PROOFREAD'){
   need(hasText(r.coreToKeep)&&Array.isArray(r.allowedRanges)&&r.allowedRanges.length>0,'LIGHT_SCOPE_AND_CORE_REQUIRED','HOLD_MISSING_SOURCE');
   let previousEnd=-1;
   for(const x of r.allowedRanges){
    need(x&&Number.isSafeInteger(x.start)&&Number.isSafeInteger(x.end)&&x.start>=0&&x.start<x.end&&x.end<=r.body.length&&x.start>=previousEnd,'LIGHT_ALLOWED_RANGE_INVALID','STOP_UNSAFE_EDIT');
    anchor(r.body,{start:x.start,end:x.end,quote:r.body.slice(x.start,x.end)});
    previousEnd=x.end;
   }
   s.lightOrigins=Array.from({length:r.body.length},(_,i)=>i);
  }
  if(r.coreToKeep!=null)need(hasText(r.coreToKeep),'INVALID_DECLARED_CORE','HOLD_MISSING_SOURCE');
  if(['FINAL_EDIT','LIGHT_PROOFREAD'].includes(s.route)&&!(s.route==='FINAL_EDIT'&&s.sourceScope==='MANUSCRIPT_ONLY'&&(r.sourcePolicy??'AVAILABLE_ONLY')==='AVAILABLE_ONLY'))need(hasText(r.coreToKeep),'PRESERVED_CORE_REQUIRED','HOLD_MISSING_SOURCE');
  return action(s,'SOURCE_PRECHECK',['SOURCE_PRECHECK'],{authorityOrder:AUTHORITY_ORDER,canonicalV28Path:'source/話レイヤー_v28_AI_NATIVE_CURRENT.md',v28Policy:s.v28Policy,readObligation:'Full relevant sources; byte availability does not prove semantic reading.'});
 }catch(e){return stop(s,e.status??'STOP_EVIDENCE',e.code??e.message);}
}
function denialClaims(v) {
 if(!v||typeof v!=='object')return;
 for(const [k,x] of Object.entries(v)) {
  need(!(['author_unknown','authorUnknownGuaranteed','completeConsistencyGuaranteed'].includes(k)&&x!==false),'UNSUPPORTED_QUALITY_GUARANTEE');
  denialClaims(x);
 }
}
function validateReads(s,o) {
 const all=s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT');need(Array.isArray(o.reads),'READ_LEDGER_REQUIRED');
 need(digest(o.reads.map(x=>x.sourceId).sort())===digest(all.map(x=>x.id).sort()),'READ_COVERAGE_SET_MISMATCH');
 for(const x of o.reads) {
  const src=all.find(y=>y.id===x.sourceId);need(src&&x.sha256===src.sha256&&x.start===0&&x.end===src.text.length&&x.status==='HOST_ATTESTED_READ'&&hasText(x.note),'SOURCE_READ_ATTESTATION_INVALID');
 }
 need(o.bodySha===s.baseline.sha256&&o.bodyRead===true,'WHOLE_BODY_READ_ATTESTATION_REQUIRED');
 if(s.layer||(s.route==='FINAL_EDIT'&&s.v28Policy?.mode==='ON'))need(o.v28ReadSha===sha256(localV28()),'V28_READ_ATTESTATION_REQUIRED');
 need(Array.isArray(o.conflicts),'SOURCE_CONFLICT_LIST_REQUIRED');
 if(o.conflicts.length) {
  for(const c of o.conflicts){sourceRef(s,c.left);sourceRef(s,c.right);need(hasText(c.reason),'CONFLICT_REASON_REQUIRED');}
  stop(s,'STOP_CONFLICT','SOURCE_CONFLICT_DESIGN_RETURN');return false;
 }
 need(Array.isArray(o.requirements),'REQUIREMENT_EXTRACTION_REQUIRED');const ids=new Set();
 for(const q of o.requirements){
  need(hasText(q.id)&&!ids.has(q.id)&&hasText(q.expectedEffect),'REQUIREMENT_ID_OR_EFFECT_INVALID');ids.add(q.id);
  const authority=sourceRef(s,q.source);need(REQUIREMENT_AUTHORITY_KINDS.includes(authority.kind),'REQUIREMENT_SELF_AUTHORITY_DENIED');
  if(authority.kind==='EP_LAYER') {
   need(q.scope==='PROSE_EFFECT','EP_LAYER_STORY_REQUIREMENT_DENIED');
   if(s.layer?.format==='NATIVE_BINDING_MANIFEST_V001'){const declared=s.layer.items.find(i=>i.id===q.layerItemId);need(declared&&digest(q.source)===digest(declared.selected),'NATIVE_LAYER_REQUIREMENT_SOURCE_MISMATCH');}
   need(s.layer?.items?.some(x=>x.id===q.layerItemId&&x.expectedEffect===q.expectedEffect),'EP_LAYER_UNSELECTED_REQUIREMENT_DENIED');
  } else need(q.scope==null||['STORY_CONDITION','PROSE_EFFECT'].includes(q.scope),'REQUIREMENT_SCOPE_INVALID');
 }
 const layerReq=o.requirements.filter(x=>s.sources.find(z=>z.id===x.source.sourceId)?.kind==='EP_LAYER');
 need(digest(layerReq.map(x=>x.layerItemId).sort())===digest((s.layer?.items??[]).map(x=>x.id).sort()),'EP_LAYER_REQUIREMENT_SET_MISMATCH');
 // Prior/next episodes are continuity context, not automatic mandatory episode obligations.
 for(const src of all.filter(x=>!['PW_BODY','V28_RUNTIME','OPTIONAL_SAMPLE','LEGACY_REFERENCE','INDEPENDENT_REVIEW','EP_LAYER','PRIOR_EP','NEXT_EP','EXECUTION_QUEUE'].includes(x.kind)))
  need(o.requirements.some(x=>x.source.sourceId===src.id),'SOURCE_REQUIREMENTS_NOT_EXTRACTED:'+src.id);
 // Design intent is the editorial destination, not the draft or the prose layer.
 // Host extracts it, with citations, from design-authoritative documents only.
 need(Array.isArray(o.designGoals),'DESIGN_GOALS_REQUIRED');
 if(s.route==='FINAL_EDIT'){
  if(s.sourceScope==='MANUSCRIPT_ONLY')need(o.designGoals.length===0,'BODY_ONLY_DESIGN_GOAL_MUST_NOT_BE_INVENTED');
  else need(o.designGoals.length>0&&o.designGoals.some(g=>g.priority==='CORE'),'CORE_DESIGN_GOAL_REQUIRED');
 }
 const goalIds=new Set();
 for(const g of o.designGoals){
  need(hasText(g.id)&&!goalIds.has(g.id)&&hasText(g.objective)&&hasText(g.readerEffect)&&hasText(g.successSignal)&&hasText(g.reason),'DESIGN_GOAL_FIELDS_REQUIRED');
  goalIds.add(g.id);
  need(['CORE','SUPPORT'].includes(g.priority),'DESIGN_GOAL_PRIORITY_INVALID');
  const src=sourceRef(s,g.source);
  need(['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN'].includes(src.kind),'DESIGN_GOAL_WRONG_AUTHORITY');
  need(g.source.anchor.quote.length>=10,'DESIGN_GOAL_SOURCE_TOO_THIN');
 }
 s.designGoals=clone(o.designGoals);
 s.requirements=clone(o.requirements);
 s.readCoverage=clone(o.reads);return true;
}
function auditSkills(s) {
 return ['CONTRADICTION_AUDIT','CHARACTER_VOICE_AUDIT','INERTIA_AUDIT','PROSE_MOTION_AUDIT',...((s.layer?.items.length||requiresV28ProsePlan(s))?['LAYERS_REVERSE_TRACE']:[]),...(s.sources.some(x=>['PRIOR_EP','NEXT_EP'].includes(x.kind))?['CONTINUITY_AUDIT']:[])];
}
function toAudit(s,post=false,extra={}) {return action(s,post?'POST_EDIT_RECHECK':'ISSUE_AND_EFFECT_AUDIT',[...(post?['POST_EDIT_RECHECK','DIFF_LOSS_AUDIT','WHOLE_TEXT_SCENE_MAP']:[]),...auditSkills(s)],{scenes:s.scenes,layerItems:s.layer?.items??[],v28Plan:s.v28Plan??null,designGoals:s.designGoals,requirements:s.requirements,priorIssues:s.issueLedger??[],...extra});}
function toEdit(s,o) {
 if(s.iteration>=s.iterationBudget)return stop(s,'HOLD_ITERATION_BUDGET','UNRESOLVED_AT_ITERATION_LIMIT');
 const plan=o.plan;need(plan&&Array.isArray(plan.issueIds)&&plan.issueIds.length>0&&hasText(plan.reason),'EDIT_PLAN_REQUIRED');
 need(plan.issueIds.every(id=>s.lastAudit.issues.some(x=>x.issue_id===id)),'PLAN_UNKNOWN_ISSUE');
 need(s.lastAudit.issues.filter(x=>['OPEN','UNVERIFIED'].includes(x.disposition)).every(x=>plan.issueIds.includes(x.issue_id)),'PLAN_OMITS_OPEN_ISSUE');
 const ops=s.lastAudit.issues.filter(x=>plan.issueIds.includes(x.issue_id)).map(x=>x.operation);
 if(ops.includes('DESIGN_RETURN'))return stop(s,'HOLD_DESIGN_RETURN','EDITORIAL_AUTHORITY_EXCEEDED');
 const skills=['EDIT_PATCH',...(ops.some(x=>['CUT','MERGE','MOVE'].includes(x))?['GLOBAL_REASSEMBLY']:[]),...(ops.includes('COOL')?['COOLING']:[])];
 return action(s,'EDIT_PATCH',skills,{plan,issues:s.lastAudit.issues,designGoals:s.designGoals,baselineSha:s.baseline.sha256,branchOnly:true});
}
function nextSurfaceOrTitle(s){
 if(s.route!=='FINAL_EDIT'||s.surfacePolicy==='OFF')return nextTitle(s);
 const assignment=surfaceAssignment(body(s));
 return action(s,'SURFACE_JUDGMENT',['SURFACE_JUDGMENT'],{assignment,assignmentSha:digest(assignment),previousAuditSha:s.lastAudit?.bodySha??null,comparisonWithBaselineRequired:true});
}
function nextDisplayOrReview(s){
 if(s.route!=='FINAL_EDIT'||s.displayPolicy==='OFF')return action(s,'INDEPENDENT_REVIEW_BOUNDARY',['INDEPENDENT_REVIEW_BOUNDARY'],{independentEvaluationOptional:true,selfReviewDoesNotGrantQualityPass:true,finalAuditSha:s.lastAudit?.bodySha??null});
 const assignment=displayAssignment(body(s),s.baseline.text,s.seriesDisplayLayer);
 return action(s,'DISPLAY_STYLE_AUDIT',['DISPLAY_STYLE_AUDIT'],{assignment,assignmentSha:digest(assignment),mustUseSameProfileAcrossWorks:true,seriesProfileRequired:!!s.seriesDisplayLayer});
}
function requestNewVisualReflow(s,diagnostics){
 if(s.displayAttempts>=4)return stop(s,'HOLD_EDITOR_REVIEW','DISPLAY_STYLE_NOT_CONVERGED_WITHIN_RETRY_BUDGET');
 s.displayAttempts++;s.displayReview=null;
 return action(s,'VISUAL_REFLOW',['VISUAL_REFLOW'],{lexicalPolicy:'Only line breaks and standalone ＊; preserve lexical content.',displayProfile:DISPLAY_PROFILE,seriesDisplay:s.seriesDisplayLayer?{id:s.seriesDisplayLayer.seriesId,profileId:s.seriesDisplayLayer.profileId,sha256:s.seriesDisplayLayer.sha256}:null,rebuildFromMeaning:true,previousDisplayDiagnostics:diagnostics,doNotMirrorBaselineSpacing:true});
}
function nextTitle(s){
 return action(s,'TITLE_DECISION',['TITLE_DECISION'],{fixedTitle:s.request.fixedTitle??null,coreToKeep:s.request.coreToKeep??null});
}
function secondPassDecision(s,o){
 if(s.route!=='FINAL_EDIT'||!s.secondPass?.enabled)return null;
 if(s.secondPass.phase==='FIRST_PASS'){
  if(s.possibility.enabled&&!s.possibility.map){
   s.secondPass.phase='EXPLORING';
   return action(s,'SECOND_PASS_POSSIBILITY_MAP',['SECOND_PASS_POSSIBILITY_MAP'],{
    firstPassBodySha:s.confirmed.sha256,baselineSha:s.baseline.sha256,
    firstPassAudit:s.lastAudit,designGoals:s.designGoals,
    originalMaterial:s.baseline.text,confirmedText:s.confirmed.text,
    modes:POSSIBILITY_MODES,comparisonRequired:true,
    contract:'source/SECOND_PASS_POSSIBILITY_EXPLORATION_CONTRACT_v001.md'
   });
  }
  return beginSecondPassSelect(s);
 }
 if(s.secondPass.phase==='SECOND_PASS'){
  s.secondPass.phase='COMPLETE';
  s.secondPass.completedBodySha=s.confirmed.sha256;
 }
 return null;
}
function beginSecondPassSelect(s){
  s.secondPass.phase='SELECTING';
  return action(s,'SECOND_PASS_SELECT',['SECOND_PASS_SELECT'],{
   firstPassBodySha:s.confirmed.sha256,baselineSha:s.baseline.sha256,
   firstPassAudit:s.lastAudit,designGoals:s.designGoals,
   branches:s.branches.map(x=>({id:x.id,status:x.status,sha256:x.sha256})),
   methodCatalog:SECOND_PASS_METHODS,selectionPolicy:'HOST_GROUNDED_MULTILABEL',
   requiredAssessments:Object.keys(SECOND_PASS_METHODS),
   possibilityMap:s.possibility.map??null});
}
function decide(s,o) {
 need(['KEEP','EDIT','DESIGN_RETURN','HOLD'].includes(o.decision),'EDITOR_DECISION_REQUIRED');
 if(o.decision==='DESIGN_RETURN')return stop(s,'HOLD_DESIGN_RETURN','EDITOR_REQUIRES_DESIGN_AUTHORITY');
 if(o.decision==='HOLD')return stop(s,'HOLD_EDITOR_REVIEW','SEMANTIC_JUDGMENT_UNRESOLVED');
 if(o.decision==='EDIT')return toEdit(s,o);
 if(unresolved(s.lastAudit,s.sourceScope))return stop(s,'HOLD_EDITOR_REVIEW','UNRESOLVED_AUDIT_CANNOT_FINALIZE');
   if(s.confirmed?.sha256===s.baseline?.sha256&&s.branches.some(b=>b.status==='CONFIRMED')&&s.issueLedger.some(i=>i.disposition==='RESOLVED'))return stop(s,'HOLD_EDITOR_REVIEW','ISSUE_RESOLUTION_NET_EFFECT_REVERSED');
 return secondPassDecision(s,o)??nextSurfaceOrTitle(s);
}
function lossRecheck(s,o) {
 const c=s.candidate;if(!c)return;
 const comparison=o.outcomeComparison;
 need(comparison&&comparison.previousSha===s.confirmed.sha256&&comparison.baselineSha===s.baseline.sha256&&comparison.candidateSha===c.sha256,'OUTCOME_COMPARISON_BINDING_REQUIRED');
 need(['IMPROVED','NECESSARY_EQUIVALENT','DEGRADED','UNVERIFIED'].includes(comparison.againstPrevious)&&['IMPROVED','NECESSARY_EQUIVALENT','DEGRADED','UNVERIFIED'].includes(comparison.againstBaseline),'OUTCOME_COMPARISON_VERDICTS_REQUIRED');
 need(hasText(comparison.designGain)&&hasText(comparison.costs)&&hasText(comparison.preservedStrengths)&&hasText(comparison.reason),'OUTCOME_COMPARISON_SUBSTANCE_REQUIRED');
 anchor(s.confirmed.text,comparison.before);anchor(c.text,comparison.after);
  need(c.edits.some(e=>anchorTouchesChange(comparison.before,e.source_anchor))&&c.edits.some(e=>anchorTouchesChange(comparison.after,e.final_anchor)),
   'OUTCOME_COMPARISON_UNRELATED_TO_EDITS');
 need(Array.isArray(comparison.goalIds)&&new Set(comparison.goalIds).size===comparison.goalIds.length&&comparison.goalIds.every(id=>s.designGoals.some(g=>g.id===id)),'OUTCOME_COMPARISON_GOAL_LINK_REQUIRED');
  if(s.route==='FINAL_EDIT'&&s.designGoals.length>0)need(comparison.goalIds.length>0,'OUTCOME_COMPARISON_GOAL_LINK_REQUIRED');
 need(Array.isArray(comparison.alternatives)&&comparison.alternatives.length>0&&comparison.alternatives.every(x=>hasText(x.strategy)&&hasText(x.tradeoff)),'OUTCOME_ALTERNATIVE_ASSESSMENT_REQUIRED');

 need(Array.isArray(o.editChecks)&&digest(o.editChecks.map(x=>x.edit_id).sort())===digest(c.edits.map(x=>x.edit_id).sort()),'EDIT_RECHECK_COVERAGE_MISMATCH');
 need(Array.isArray(comparison.acceptedLosses),'ACCEPTED_LOSSES_REQUIRED');
 let rollback=['DEGRADED','UNVERIFIED'].includes(comparison.againstPrevious)||['DEGRADED','UNVERIFIED'].includes(comparison.againstBaseline);
 const candidateEdits=new Map(c.edits.map(e=>[e.edit_id,e]));
 const editChecks=new Map(o.editChecks.map(x=>[x.edit_id,x]));
 const softDimensions=['heat','voice','layerEffects','readerInference'];
 const acceptedLossKeys=new Set();
 for(const loss of comparison.acceptedLosses){
  need(loss&&candidateEdits.has(loss.editId)&&softDimensions.includes(loss.dimension)&&['LOST','UNKNOWN'].includes(loss.status)&&
   hasText(loss.loss)&&hasText(loss.acceptedBecause)&&hasText(loss.compensatingGain),'ACCEPTED_LOSS_RECORD_INVALID');
  const key=`${loss.editId}:${loss.dimension}`;need(!acceptedLossKeys.has(key),'ACCEPTED_LOSS_DUPLICATE');acceptedLossKeys.add(key);
  const check=editChecks.get(loss.editId);need(check?.[loss.dimension]===loss.status,'ACCEPTED_LOSS_STATUS_MISMATCH');
  anchor(s.confirmed.text,loss.before);anchor(c.text,loss.after,true);
  need(anchorTouchesChange(loss.before,candidateEdits.get(loss.editId).source_anchor)&&anchorTouchesChange(loss.after,candidateEdits.get(loss.editId).final_anchor),'ACCEPTED_LOSS_UNRELATED_TO_EDIT');
 }
 for(const x of o.editChecks) {
  need(['IMPROVED','REQUIRED','UNKNOWN','DEGRADED'].includes(x.classification)&&['PRESERVED','LOST','UNKNOWN'].includes(x.heat)&&hasText(x.reason),'EDIT_RECHECK_INVALID');
  for(const f of ['causality','voice','layerEffects','continuity','readerInference'])need(['PRESERVED','LOST','UNKNOWN','NOT_APPLICABLE'].includes(x[f]),`LOSS_CHECK_REQUIRED:${f}`);
  anchor(c.text,x.finalAnchor,true);
  need(anchorTouchesChange(x.finalAnchor,candidateEdits.get(x.edit_id).final_anchor),'EDIT_RECHECK_ANCHOR_DISJOINT');
  if(x.classification==='UNKNOWN')rollback=true;
  if(x.classification==='DEGRADED'&&!softDimensions.some(d=>acceptedLossKeys.has(`${x.edit_id}:${d}`)))rollback=true;
  // Causality and continuity are hard invariants, not artistic currency.
  if(['causality','continuity'].some(k=>['LOST','UNKNOWN'].includes(x[k])))rollback=true;
  // A soft literary loss may be deliberately exchanged for a stronger net result,
  // but it must be named, anchored, and explicitly accepted by the editor.
  for(const dimension of softDimensions){
   if(['LOST','UNKNOWN'].includes(x[dimension])&&!acceptedLossKeys.has(`${x.edit_id}:${dimension}`))rollback=true;
  }
 }
 if(Object.values(o.checks).some(x=>x.status==='REGRESSION')||o.bodyFacts.some(x=>x.verdict==='NEW_SETTING'))rollback=true;
 // New contradictions after a structural change cannot be promoted as an improvement.
 const priorIds=new Set(s.lastAudit.issues.map(i=>i.issue_id));
 if(o.issues.some(i=>i.issue_type==='CONTRADICTION'&&i.disposition==='OPEN'&&!priorIds.has(i.issue_id)))rollback=true;
 c.recheck=clone(o);c.status=rollback?'ROLLED_BACK':'CONFIRMED';s.branches.push(clone(c));
 if(rollback) {s.pendingResolutionInvalidations=[];s.pendingEditFootprints=null;s.candidate=null;s.pendingLightOrigins=null;s.pendingLockedSpans=null;s.lastAudit=null;return toAudit(s,true,{rollbackOf:c.id,rollbackReason:'REGRESSION_LOSS_OR_UNKNOWN_EFFECT',confirmedSha:s.confirmed.sha256});}
 s.confirmed={id:'CONFIRMED_'+s.iteration,parentId:c.id,text:c.text,sha256:c.sha256,status:'GROUNDED_HOST_RECHECK'};s.candidate=null;
 s.surfacePending=null;s.surfaceJudgment=null;
  s.lockedSpans=s.pendingLockedSpans??s.lockedSpans;s.pendingLockedSpans=null;
 s.editFootprints=s.pendingEditFootprints??{};s.pendingEditFootprints=null;
  if(s.route==='LIGHT_PROOFREAD'){need(Array.isArray(s.pendingLightOrigins)&&s.pendingLightOrigins.length===c.text.length,'LIGHT_ORIGIN_MAP_MISSING');s.lightOrigins=s.pendingLightOrigins;s.pendingLightOrigins=null;}
 return null;
}
function title(s,o) {
 if(s.route==='FINAL_EDIT'&&s.surfacePolicy==='CONVERGED')need(s.surfaceJudgment?.verdict==='INTENTIONAL'&&s.surfaceJudgment.bodySha===sha256(body(s)),'SURFACE_JUDGMENT_NOT_FINISHED');
 need(o.bodySha===sha256(body(s))&&hasText(o.selectedTitle)&&safeDeliveryLabel(o.selectedTitle)&&hasText(o.reason),'TITLE_EVIDENCE_REQUIRED');
 need(Array.isArray(o.candidates)&&o.candidates.length>0&&o.candidates.some(c=>c.title===o.selectedTitle),'SELECTED_TITLE_NOT_IN_CANDIDATES');
 for(const c of o.candidates){need(hasText(c.title)&&safeDeliveryLabel(c.title)&&hasText(c.reason)&&c.newFact===false,'TITLE_CANDIDATE_INVALID');anchor(body(s),c.actual);}
 if(s.request.fixedTitle!=null)need(o.selectedTitle===s.request.fixedTitle,'FIXED_TITLE_CHANGED','STOP_UNSAFE_EDIT');
 s.title=clone(o);
 if(s.route==='TITLE_ONLY') {s.state='TITLE_COMPLETE';s.pendingAction=null;return s;}
 return requestNewVisualReflow(s,null);
}
function review(s,o) {
 s.possibility.finalReview=checkPossibilityFinalReview(s,o);
 if(s.route==='FINAL_EDIT'&&s.literaryAutonomyPolicy==='REQUIRED'&&o.mode==='EDITOR_FINAL_JUDGMENT'&&o.verdict==='PASS')s.literaryAutonomy=checkLiteraryAutonomy(s,o);
 need(o.bodySha===sha256(body(s))&&['UNTESTED','SELF_RECHECK','EDITOR_FINAL_JUDGMENT','INDEPENDENT_REVIEW'].includes(o.mode),'REVIEW_MODE_OR_BODY_INVALID');
 if(s.route==='FINAL_EDIT'&&o.mode!=='EDITOR_FINAL_JUDGMENT')return stop(s,'HOLD_EDITOR_REVIEW','EDITOR_FINAL_JUDGMENT_REQUIRED');
 if(o.mode==='SELF_RECHECK'){need(hasText(o.reason),'SELF_RECHECK_REASON_REQUIRED');anchor(body(s),o.actual);}
 if(o.mode==='EDITOR_FINAL_JUDGMENT') {
  need(['PASS','HOLD'].includes(o.verdict),'EDITOR_FINAL_VERDICT_REQUIRED');
  need(hasText(o.reason)&&hasText(o.designFit)&&hasText(o.novelQuality)&&hasText(o.remainingRisk),'EDITOR_FINAL_RATIONALE_REQUIRED');
  need(o.baselineSha===s.baseline.sha256&&o.finalSha===sha256(body(s)),'EDITOR_FINAL_COMPARISON_BINDING_REQUIRED');
  need(Array.isArray(o.goalIds)&&digest(o.goalIds.slice().sort())===digest(s.designGoals.map(g=>g.id).sort()),'EDITOR_FINAL_GOAL_SET_REQUIRED');
  need(o.contradictionAudit==='NO_DETECTED_UNRESOLVED'&&o.driftAudit==='NO_DETECTED_UNRESOLVED','EDITOR_FINAL_UNRESOLVED_CONFLICT');
  anchor(body(s),o.actual);
  s.review=clone(o);
  if(o.verdict!=='PASS')return stop(s,'HOLD_EDITOR_REVIEW','EDITOR_FINAL_JUDGMENT_HOLD');
 }
 if(o.mode==='INDEPENDENT_REVIEW') {
  need(hasText(o.reviewerId)&&o.reviewerId!==(s.request.editorId??'EDITOR_HOST'),'INDEPENDENT_REVIEWER_REQUIRED');
  need(hasText(o.reviewText)&&sha256(o.reviewText)===o.reviewSha&&typeof o.blind==='boolean','REVIEW_ARTIFACT_REQUIRED');
  let r;try{r=JSON.parse(o.reviewText);}catch{need(false,'REVIEW_JSON_REQUIRED');}
  need(r.bodySha===o.bodySha&&r.reviewerId===o.reviewerId&&r.blind===o.blind&&['PASS','HOLD','FAIL'].includes(r.verdict)&&hasText(r.reason),'REVIEW_ARTIFACT_BINDING_MISMATCH');
  anchor(body(s),r.actual);s.review=clone(o);
  if(r.verdict!=='PASS')return stop(s,'HOLD_EDITOR_REVIEW','INDEPENDENT_REVIEW_NOT_PASS');
 }
 s.review=clone(o);
 const report=editorReport(s);const labels=[s.request.workTitle,s.request.partLabel,s.request.episodeId,s.title.selectedTitle].filter(hasText);
 need(labels.every(safeDeliveryLabel),'FINAL_DELIVERY_LABEL_UNSAFE','STOP_UNSAFE_EDIT');
 // End-to-end invariant, including a future new host/edit path: FULL edits
 // cannot silently create/remove non-layout controls; VISUAL_REFLOW alone
 // may change CR/LF under its precise lexical preservation rules.
 requireControlFrameStability(s.baseline.text,body(s));
 need(protectedControlSequence(body(s))===protectedControlSequence(s.baseline.text),
  'FINAL_BODY_CONTROL_PROVENANCE_CHANGED','STOP_UNSAFE_EDIT');
 const files={'TMP_TS90_FINAL_BODY.txt':labels.join('\n')+'\n\n'+body(s),'TMP_TS90_WORK_REPORT.json':JSON.stringify(report,null,2)};
 s.artifact={files,sha256:digest(files),bodySha:sha256(body(s)),reportSha:digest(report)};
 return action(s,'FINAL_TERMINAL_AUDIT',['FINAL_EDITOR_GATE'],{artifactSha:s.artifact.sha256,reportSha:s.artifact.reportSha,finalBodySha:s.artifact.bodySha,qualityStatus:report.editorialJudgmentStatus});
}
function acceptHost(s,result) {
 const a=s.pendingAction;need(a,'PENDING_ACTION_REQUIRED');
 need(result.schema===ACTION_SCHEMA&&result.runtimeVersion===RUNTIME_VERSION,'HOST_SCHEMA_OR_VERSION_MISMATCH');
 for(const k of ['sessionId','actionId','actionType','inputSha','episodeId'])need(result[k]===a[k],`HOST_${k}_MISMATCH`);
 need(result.output&&result.outputSha===digest(result.output),'HOST_OUTPUT_HASH_MISMATCH');
 denialClaims(result);const o=result.output;s.pendingAction=null;
 if(o.control==='HOLD'||o.control==='STOP') {need(hasText(o.reason),'HOST_HALT_REASON_REQUIRED');return stop(s,o.control==='HOLD'?'HOLD_EDITOR_REVIEW':'STOP_UNSAFE_EDIT',o.reason);}
 switch(a.actionType) {
  case 'CONSULT':need(hasText(o.answer)&&o.body==null&&o.edits==null,'CONSULT_MUST_NOT_EDIT');s.consultAnswer=o.answer;s.state='CONSULT_COMPLETE';return s;
  case 'SOURCE_PRECHECK': {
   if(!validateReads(s,o))return s;
   if(s.route==='TITLE_ONLY')return action(s,'TITLE_DECISION',['TITLE_DECISION'],{fixedTitle:s.request.fixedTitle??null});
   return action(s,'WHOLE_TEXT_SCENE_MAP',['WHOLE_TEXT_SCENE_MAP'],{layerItems:s.layer?.items??[],v28Policy:s.v28Policy,v28PlanRequired:requiresV28ProsePlan(s),designGoals:s.designGoals,editAllowed:false});
  }
  case 'WHOLE_TEXT_SCENE_MAP':
   need(o.bodySha===sha256(body(s)),'SCENE_BODY_HASH_MISMATCH');s.scenes=sceneMap(body(s),o.scenes);
   if(requiresV28ProsePlan(s))s.v28Plan=freezeV28Plan(s,o.v28ProsePlan,body(s));
   sceneLayerTrace(s,s.scenes);
   return toAudit(s);
  case 'SECOND_PASS_POSSIBILITY_MAP': {
   s.possibility.map=freezePossibilityMap(s,o);
   return beginSecondPassSelect(s);
  }
  case 'SECOND_PASS_SELECT': {
   s.possibility.selection=checkPossibilitySelector(s,o);
   s.secondPass.selection=freezeSecondPassSelection(s,o);
   s.secondPass.phase=s.secondPass.selection.selectedMethods.length?'SECOND_PASS':'COMPLETE';
   if(s.secondPass.phase==='COMPLETE'){
    s.secondPass.completedBodySha=s.confirmed.sha256;
    return nextSurfaceOrTitle(s);
   }
   return action(s,'SECOND_PASS_AUDIT',['SECOND_PASS_AUDIT',...auditSkills(s)],{
    selectionSha:s.secondPass.selection.sha256,
    selectedMethods:s.secondPass.selection.selectedMethods,
    assessments:s.secondPass.selection.assessments,
    firstPassBodySha:s.secondPass.selection.firstPassBodySha,
    originalBodySha:s.baseline.sha256,
    designGoals:s.designGoals,scenes:s.scenes,
    possibilityMap:s.possibility.map??null,possibilityChoice:s.possibility.selection??null,
    rules:'Audit only selected methods; all unresolved issues must be attributed.'});
  }
  case 'SECOND_PASS_AUDIT': {
   const checked=audit(body(s),o,s);
   s.secondPass.audit=validateSecondPassAudit(s,o,checked);
   s.possibility.audit=checkPossibilityAudit(s,o);
   s.lastAudit=checked;s.issueLedger=clone(checked.issues);
   return decide(s,o);
  }
  case 'ISSUE_AND_EFFECT_AUDIT':
   if(s.surfacePending?.length)verifySurfaceReopenIssues(s,o);
   s.lastAudit=audit(body(s),o,s);
   s.issueLedger=clone(s.lastAudit.issues);
   if(s.route==='DIAGNOSE_ONLY') {s.state='DIAGNOSIS_COMPLETE';return s;}
   return decide(s,o);
  case 'EDIT_PATCH': {
   if(s.route==='DIAGNOSE_ONLY')need(false,'DIAGNOSIS_CANNOT_EDIT');
   const edits=patches(body(s),o,s);
   if(s.route==='FINAL_EDIT'){
    // FULL prose revision is not a license to mint terminal controls or
    // invisible direction/format switches. A received control remains in the
    // text when the host edits *around* it. A patch touching any existing
    // dangerous control needs a separate explicit authority workflow, which
    // this generic runtime deliberately does not offer.
    for(const e of edits){
     need(!unsafeNewBodyControls.test(e.before)&&!unsafeNewBodyControls.test(e.after),
      'FULL_EDIT_CONTROL_CHAR_DENIED','STOP_UNSAFE_EDIT');
    }
   }
   s.pendingLockedSpans=advanceLockedSpans(body(s),o.body,edits,s.lockedSpans);
   // Track the actual effective region of each accepted edit across successive
   // coordinate-changing patches. A broad issue quote must not make all later
   // unrelated edits invalidate that issue, while partial reversals must not
   // continue to borrow an old edit ID as current evidence.
   const touched=(a,b)=>a.start===a.end?(b.start<=a.start&&a.start<=b.end):(b.start===b.end?(a.start<=b.start&&b.start<=a.end):a.start<b.end&&b.start<a.end);
   const past=s.editFootprints??{};
   const invalidatedEdits=new Set(Object.entries(past).filter(([,span])=>edits.some(e=>touched(span,e.source_anchor))).map(([id])=>id));
   s.pendingResolutionInvalidations=(s.lastAudit?.issues??[])
     .filter(i=>i.disposition==='RESOLVED'&&i.edit_ids.some(id=>invalidatedEdits.has(id)))
     .map(i=>i.issue_id);
   // Untrusted edit IDs must be data-only properties. Null prototype prevents
   // __proto__/constructor names from altering evidence map inheritance if a
   // future caller extends the accepted ID alphabet. Canonical JSON supports it.
   const shifted=Object.create(null);
   for(const [id,span] of Object.entries(past)){
     if(invalidatedEdits.has(id))continue;
     const shift=(pos)=>pos+edits.reduce((sum,e)=>sum+(e.source_anchor.end<=pos?e.after.length-(e.source_anchor.end-e.source_anchor.start):0),0);
     shifted[id]={start:shift(span.start),end:shift(span.end)};
   }
   for(const e of edits)shifted[e.edit_id]={start:e.final_anchor.start,end:e.final_anchor.end};
   s.pendingEditFootprints=shifted;
   if(s.route==='LIGHT_PROOFREAD'){
    const oldOrigins=s.lightOrigins;need(Array.isArray(oldOrigins)&&oldOrigins.length===s.confirmed.text.length,'LIGHT_ORIGIN_MAP_INVALID');
    const permitted=i=>s.request.allowedRanges.some(x=>i>=x.start&&i<x.end);
    // An origin identifies *where an edit is authorized*, not how many
    // characters it may mint. Coalesce touching permitted ranges into one
    // authority island and bind the total live size to the ORIGINAL island.
    // Each island has a small correction margin; growing by 600 characters
    // from a one-character permission is not LIGHT_PROOFREAD.
    const islands=[];
    for(const range of s.request.allowedRanges){
     const last=islands.at(-1);
     if(last&&last.end===range.start)last.end=range.end;
     else islands.push({start:range.start,end:range.end});
    }
    const maxIslandLength=x=>{
     const initial=x.end-x.start;
     return initial+Math.min(8,Math.max(2,Math.ceil(initial/4)));
    };
    let originCursor=0;const nextOrigins=[];
    for(const e of edits){
     need(!['MOVE','MERGE','CUT'].includes(e.op),'LIGHT_EDIT_OPERATION_DENIED','STOP_UNSAFE_EDIT');
     const {start,end}=e.source_anchor;
     // Newline / paragraph layout belongs to VISUAL_REFLOW, not to a scoped
     // lexical proofread transaction. Never allow a one-character grant to
     // mint an entire paragraph (including line breaks).
     need(!/[\r\n\u2028\u2029]/u.test(e.after),'LIGHT_EDIT_STRUCTURAL_INSERT_DENIED','STOP_UNSAFE_EDIT');
     // A proofread edit is lexical only. REWRITE with an empty replacement
     // cannot erase a pre-existing newline or silently join paragraphs.
     need(!/[\r\n\u2028\u2029]/u.test(body(s).slice(start,end)),'LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED','STOP_UNSAFE_EDIT');
     // New Unicode format controls can reorder or reshape adjacent words
     // without touching their UTF-16 units. Typesetting belongs elsewhere.
     need(!/\p{Cf}/u.test(e.after),'LIGHT_EDIT_FORMAT_CONTROL_DENIED','STOP_UNSAFE_EDIT');
     // No newly minted C0/C1 control code points in LIGHT lexical edits.
     // Controls already present in the received prose are source content:
     // a KEEP operation preserves them, but LIGHT cannot remove, move, duplicate,
     // or reissue them while rewriting a larger span. Such work needs a
     // separate explicit authority and cannot inherit a proofread grant.
     const originalSlice=body(s).slice(start,end);
     const lightControlChars=/[\x00-\x1f\x7f-\x9f]/u;
     need(!lightControlChars.test(originalSlice)&&!lightControlChars.test(e.after) ||
      e.after===originalSlice,
      'LIGHT_EDIT_CONTROL_CHAR_DENIED','STOP_UNSAFE_EDIT');
     const covered=oldOrigins.slice(start,end);
     if(start<end)need(covered.length===end-start&&covered.every(permitted),'LIGHT_EDIT_OUT_OF_SCOPE','STOP_UNSAFE_EDIT');
     else need((start<oldOrigins.length&&permitted(oldOrigins[start]))||(start>0&&permitted(oldOrigins[start-1])),'LIGHT_INSERT_OUT_OF_SCOPE','STOP_UNSAFE_EDIT');
     nextOrigins.push(...oldOrigins.slice(originCursor,start));
     const origin=covered.length?covered[0]:(start<oldOrigins.length&&permitted(oldOrigins[start])?oldOrigins[start]:oldOrigins[start-1]);
     for(let n=0;n<e.after.length;n++)nextOrigins.push(origin);
     originCursor=end;
    }
    nextOrigins.push(...oldOrigins.slice(originCursor));
    need(nextOrigins.length===o.body.length,'LIGHT_ORIGIN_MAP_LENGTH_MISMATCH');
     // Compare all untouched/unpermitted *grapheme clusters*, not merely
     // per-code-unit source coordinates. Combining marks and variation
     // selectors may change the glyph of an unauthorized neighbor. Compare
     // the original provenance of every code unit so equal-looking text at
     // unrelated offsets does not count as preservation.
     const graphemes=new Intl.Segmenter('und',{granularity:'grapheme'});
     const unauthorizedGraphemes=(text,origins)=>{
      const result=[];
      for(const {segment,index} of graphemes.segment(text)){
       const source=origins.slice(index,index+segment.length);
       if(source.some(origin=>!permitted(origin)))result.push({segment,source});
      }
      return result;
     };
     const originalGuard=unauthorizedGraphemes(body(s),oldOrigins);
     const candidateGuard=unauthorizedGraphemes(o.body,nextOrigins);
     need(originalGuard.length===candidateGuard.length&&originalGuard.every((g,i)=>{
      const updated=candidateGuard[i];
      return g.segment===updated.segment&&g.source.length===updated.source.length&&
       g.source.every((origin,j)=>origin===updated.source[j]);
     }),'LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED','STOP_UNSAFE_EDIT');
    // A minted character can be proofread again, but only within the
    // original island's finite budget. No subsequent edit can launder
    // inserted text into an unbounded authority grant.
    // Source positions are monotonically ordered even when a replacement
    // creates several children of one source position. Count live characters
    // in a single pass instead of O(body_length * number_of_allowed_ranges).
    const liveCounts=islands.map(()=>0);
    let islandIndex=0,previousOrigin=-1;
    for(const origin of nextOrigins){
     need(Number.isSafeInteger(origin)&&origin>=previousOrigin&&origin<s.baseline.text.length,'LIGHT_ORIGIN_PROVENANCE_INVALID','STOP_UNSAFE_EDIT');
     previousOrigin=origin;
     while(islandIndex<islands.length&&origin>=islands[islandIndex].end)islandIndex++;
     if(islandIndex<islands.length&&origin>=islands[islandIndex].start)liveCounts[islandIndex]++;
    }
    for(let n=0;n<islands.length;n++)
     need(liveCounts[n]<=maxIslandLength(islands[n]),'LIGHT_SCOPE_GROWTH_EXCEEDED','STOP_UNSAFE_EDIT');
    s.pendingLightOrigins=nextOrigins;
   }
   requireControlFrameStability(body(s),o.body);
   s.iteration++;
   s.candidate={id:'CANDIDATE_'+s.iteration,parentId:s.confirmed.id,text:o.body,sha256:sha256(o.body),status:'UNTRUSTED_CANDIDATE',edits};
   return toAudit(s,true,{baselineSha:s.baseline.sha256,previousConfirmedSha:s.confirmed.sha256,edits});
  }
  case 'POST_EDIT_RECHECK': {
   const checked=audit(body(s),o,s,true);
   // One old issue cannot be certified by its old edit after its cited span
   // was touched by a subsequent edit (including a partial reversal).
   for(const id of s.pendingResolutionInvalidations??[]){
    const item=checked.issues.find(i=>i.issue_id===id);
    need(item&&item.disposition!=='RESOLVED','STALE_RESOLUTION_REQUIRES_REEDIT:'+id,'HOLD_EDITOR_REVIEW');
   }
   s.pendingResolutionInvalidations=[];
   const rollback=lossRecheck(s,checked);if(rollback)return rollback;
   s.scenes=checked.scenes;s.lastAudit=checked;s.issueLedger=clone(checked.issues);
   return decide(s,checked);
  }
  case 'SURFACE_JUDGMENT': {
   const assignment=surfaceAssignment(body(s));
   const result=assessSurface(body(s),o,assignment);
   s.surfaceJudgment=result;
   if(result.verdict==='REOPEN'){
    s.surfacePending=result.reopen;
    return toAudit(s,false,{surfaceReopen:result.reopen,requiredIssueType:'PROSE_MOTION',noSilentKeep:true});
   }
   s.surfacePending=null;
   return nextTitle(s);
  }
  case 'TITLE_DECISION':return title(s,o);
  case 'VISUAL_REFLOW':
   if(s.route==='FINAL_EDIT'&&s.surfacePolicy==='CONVERGED'){
    const currentSha=sha256(body(s));
    // The prior editorial surface judgment may survive a display-only reflow.
    // Only accept when the last verified reflow exactly connects the judged
    // body to the current body; replay validation binds these stored facts.
    const direct=s.surfaceJudgment?.bodySha===currentSha;
    const reflowBound=s.reflowOriginSha===s.surfaceJudgment?.bodySha
     &&s.reflowEvidence?.afterSha===currentSha
     &&s.reflowOriginLexicalSha===sha256(lexical(body(s)));
    need(s.surfaceJudgment?.verdict==='INTENTIONAL'&&(direct||reflowBound),'SURFACE_JUDGMENT_STALE');
   }
   need(o.baseSha===sha256(body(s))&&typeof o.body==='string'&&o.bodySha===sha256(o.body),'REFLOW_HASH_MISMATCH');
   const reflowEv=reflow(body(s),o.body);
   const reboundLocks=rebindLockedSpansAfterReflow(body(s),o.body,s.lockedSpans);
   verifyReflowDisplayIntegrity(body(s),o.body);
   if(s.reflowOriginSha==null){s.reflowOriginSha=reflowEv.beforeSha;s.reflowOriginLexicalSha=reflowEv.lexicalSha;s.literaryFinal=clone(s.confirmed);}
   need(s.reflowOriginLexicalSha===reflowEv.lexicalSha,'REFLOW_ORIGIN_LEXICAL_MISMATCH');
   s.reflowEvidence=reflowEv;s.lockedSpans=reboundLocks;s.displayReview=null;
   s.confirmed={id:'REFLOWED_FINAL',parentId:s.confirmed.id,text:o.body,sha256:sha256(o.body),status:'LEXICALLY_VERIFIED_REFLOW'};
   if(s.reflowEvidence.beforeSha!==s.reflowEvidence.afterSha)return action(s,'POST_REFLOW_EVIDENCE_REBIND',['WHOLE_TEXT_SCENE_MAP',...auditSkills(s)],{preReflowAuditSha:s.lastAudit.bodySha,finalBodySha:sha256(body(s)),anchorRebindingRequired:true});
   return nextDisplayOrReview(s);
  case 'POST_REFLOW_EVIDENCE_REBIND':{
   need(o.decision==='KEEP','POST_REFLOW_MUST_NOT_EDIT');
   const checked=audit(body(s),o,s,true);need(!unresolved(checked,s.sourceScope),'POST_REFLOW_UNRESOLVED_AUDIT');
   s.scenes=checked.scenes;s.lastAudit=checked;s.issueLedger=clone(checked.issues);
   return nextDisplayOrReview(s);
  }
  case 'DISPLAY_STYLE_AUDIT': {
   const assignment=displayAssignment(body(s),s.baseline.text,s.seriesDisplayLayer);
   const reviewed=assessDisplay(body(s),o,assignment);
   s.displayReview=reviewed;
   if(reviewed.verdict==='REBUILD')return requestNewVisualReflow(s,reviewed.diagnostics);
   return action(s,'INDEPENDENT_REVIEW_BOUNDARY',['INDEPENDENT_REVIEW_BOUNDARY'],{independentEvaluationOptional:true,selfReviewDoesNotGrantQualityPass:true,displayProfile:DISPLAY_PROFILE,seriesDisplayStatus:reviewed.series?.status??'NO_SERIES_DECLARED',seriesDisplaySha:reviewed.series?.sha256??null,displayBodySha:reviewed.bodySha});
  }
  case 'INDEPENDENT_REVIEW_BOUNDARY':return review(s,o);
  case 'FINAL_TERMINAL_AUDIT': {
   need(o.artifactSha===s.artifact.sha256&&o.reportSha===s.artifact.reportSha&&o.bodySha===s.artifact.bodySha,'TERMINAL_ARTIFACT_BINDING_MISMATCH');
   need(Array.isArray(o.residue)&&o.residue.length===0&&hasText(o.nextAction)&&o.preservedCore===(s.request.coreToKeep??null),'TERMINAL_RESIDUE_OR_CORE_INVALID');
   need(s.lastAudit&&!unresolved(s.lastAudit,s.sourceScope)&&s.reflowEvidence&&s.title&&s.review,'FINAL_DEPENDENCY_MISSING');
   if(s.route==='FINAL_EDIT'&&s.surfacePolicy==='CONVERGED')need(s.surfaceJudgment?.verdict==='INTENTIONAL','SURFACE_JUDGMENT_MISSING');
   if(s.route==='FINAL_EDIT'&&s.displayPolicy==='UNIFIED')need(s.displayReview?.verdict==='PASS'&&s.displayReview.bodySha===sha256(body(s)),'CROSS_WORK_DISPLAY_NOT_VERIFIED');
   if(s.route==='FINAL_EDIT'&&s.seriesDisplayLayer)need(s.displayReview?.series?.status==='PASS'&&s.displayReview?.series?.sha256===s.seriesDisplayLayer.sha256,'SERIES_DISPLAY_NOT_VERIFIED');
   if(s.route==='FINAL_EDIT')need(s.review.mode==='EDITOR_FINAL_JUDGMENT'&&s.review.verdict==='PASS','EDITOR_FINAL_JUDGMENT_REQUIRED','HOLD_EDITOR_REVIEW');
   if(s.route==='FINAL_EDIT'&&s.literaryAutonomyPolicy==='REQUIRED')need(s.literaryAutonomy?.bodySha===sha256(body(s)),'LITERARY_AUTONOMY_FINAL_GATE_MISSING');
   need([s.request.workTitle,s.request.partLabel,s.request.episodeId,s.title.selectedTitle].filter(hasText).every(safeDeliveryLabel),'FINAL_DELIVERY_LABEL_UNSAFE','STOP_UNSAFE_EDIT');
   need(s.lastAudit.bodySha===sha256(body(s)),'FINAL_AUDIT_NOT_BOUND_TO_DELIVERY');
   requireControlFrameStability(s.baseline.text,body(s));
 need(protectedControlSequence(body(s))===protectedControlSequence(s.baseline.text),
    'FINAL_BODY_CONTROL_PROVENANCE_CHANGED','STOP_UNSAFE_EDIT');
   need(digest(s.artifact.files)===s.artifact.sha256,'ARTIFACT_HASH_MISMATCH');
   s.terminal={actionId:a.actionId,actionType:a.actionType,inputSha:a.inputSha,gate:clone(o),gateSha:digest(o),artifactSha:s.artifact.sha256};s.state='SUCCESS_RUNTIME';
   const report={...editorReport(s),terminalEvidence:clone(s.terminal)};
   const files={'TMP_TS90_FINAL_BODY.txt':s.artifact.files['TMP_TS90_FINAL_BODY.txt'],'TMP_TS90_WORK_REPORT.json':JSON.stringify(report,null,2)};
   s.delivery={files,sha256:digest(files),reviewedArtifactSha:s.artifact.sha256};return s;
  }
  default:need(false,'UNKNOWN_HOST_ACTION');
 }
}
function applyEvent(s,e) {
 try {
  if(e.kind==='PAUSE') {need(s.pendingAction&&hasText(e.reason),'PAUSE_REQUIRES_PENDING_ACTION');s.pausedState=s.state;s.pausedAction=s.pendingAction;s.pendingAction=null;s.state='PAUSED';return s;}
  if(e.kind==='RESUME') {need(s.state==='PAUSED','SESSION_NOT_PAUSED');s.state=s.pausedState;s.pendingAction=s.pausedAction;delete s.pausedState;delete s.pausedAction;return s;}
  if(e.kind==='EXTEND_BUDGET') {need(s.state==='HOLD_ITERATION_BUDGET'&&Number.isSafeInteger(e.additional)&&e.additional>0&&s.iterationBudget+e.additional<=100,'BUDGET_EXTENSION_INVALID');s.iterationBudget+=e.additional;s.reason=null;return toAudit(s,true,{budgetExtended:true});}
  need(e.kind==='HOST_RESULT','UNKNOWN_SESSION_EVENT');return acceptHost(s,e.result);
 }catch(error){return stop(s,error.status??'STOP_EVIDENCE',error.code??error.message);}
}
function replay(request,events) {
 const s=initialize(request);need(Array.isArray(events)&&events.length<=1200,'EVENT_BUDGET_EXCEEDED');
 for(const e of events) {
  // New actions derive their identity from the accepted prefix including this result.
  const prefixLength=s.events.length;s.events.push(clone(e));
  // Pending actions belong to the prior prefix; only subsequently generated actions use the new prefix.
  applyEvent(s,e);need(s.events.length===prefixLength+1,'EVENT_HISTORY_MUTATION');
 }
 return s;
}
function seal(s) {s.snapshotSha=digest(s);return s;}
function errorResult(e) {return {schema:SESSION_SCHEMA,runtimeVersion:RUNTIME_VERSION,state:e.status??'STOP_EVIDENCE',reason:e.code??e.message,pendingAction:null,artifact:null};}
export function createEditorSession(request={}) {try{return seal(initialize(request));}catch(e){return errorResult(e);}}
// A verified snapshot is rebuilt once, then the next event is applied to that
// freshly verified state. Never trust a cached or caller-supplied derived state.
function validatedRebuild(value) {
 const s=clone(value);const hash=s.snapshotSha;delete s.snapshotSha;
 need(hash===digest(s),'SNAPSHOT_HASH_MISMATCH');
 const rebuilt=replay(s.request,s.events);need(digest(rebuilt)===digest(s),'SESSION_REPLAY_MISMATCH');
 return rebuilt;
}
export function validateEditorSession(value) {
 try {validatedRebuild(value);return {decision:'SESSION_VALID',failures:[]};}
 catch(e){return {decision:'SESSION_INVALID',failures:[e.code??e.message]};}
}
function appendVerified(s,event){
 need(s.events.length<1200,'EVENT_BUDGET_EXCEEDED');
 const prefixLength=s.events.length;
 const e=clone(event);s.events.push(e);applyEvent(s,e);
 need(s.events.length===prefixLength+1,'EVENT_HISTORY_MUTATION');
 return seal(s);
}
function append(session,event) {
 try {return appendVerified(validatedRebuild(session),event);}catch(e){return errorResult(e);}
}
// Compact persistence: request and exact events remain the authority, not a
// stored working snapshot. A digest binds the fully reconstructed snapshot.
export const JOURNAL_SCHEMA='TS90_REPLAY_JOURNAL_v001';
export function makeEditorJournal(session){
 const s=validatedRebuild(session);
 return journalFromRebuilt(s);
}
function journalFromRebuilt(s){
 const snapshotSha=digest(s);
 const j={schema:JOURNAL_SCHEMA,runtimeVersion:RUNTIME_VERSION,packageVersion:PACKAGE_VERSION,request:s.request,events:s.events,snapshotSha};
 return {...clone(j),journalSha:digest(j)};
}
function journalRebuild(value){
 const j=clone(value), hash=j.journalSha;delete j.journalSha;
 need(j.schema===JOURNAL_SCHEMA&&j.runtimeVersion===RUNTIME_VERSION&&j.packageVersion===PACKAGE_VERSION,'JOURNAL_IDENTITY_MISMATCH');
 need(Object.keys(j).sort().join(',')==='events,packageVersion,request,runtimeVersion,schema,snapshotSha','JOURNAL_FIELDS_INVALID');
 need(hash===digest(j),'JOURNAL_HASH_MISMATCH');
 const rebuilt=replay(j.request,j.events);
 need(digest(rebuilt)===j.snapshotSha,'JOURNAL_REPLAY_MISMATCH');
 return rebuilt;
}
export function restoreEditorJournal(journal){return seal(journalRebuild(journal));}
export function createEditorJournal(request={}){
 return journalFromRebuilt(initialize(request));
}
// A callback receives a disposable, sealed copy only for mechanical assembly.
// It cannot mutate the verified runtime state. The normal event gate still runs.
export function advanceEditorJournal(journal, buildEvent){
 const s=journalRebuild(journal);
 const result=appendVerified(s,buildEvent(seal(clone(s))));
 const rebuilt=clone(result);delete rebuilt.snapshotSha;
 return {journal:journalFromRebuilt(rebuilt),session:result};
}
export function resumeEditorSession(session,result) {return append(session,{kind:'HOST_RESULT',result});}
export function pauseEditorSession(session,reason) {return append(session,{kind:'PAUSE',reason});}
export function continueEditorSession(session) {return append(session,{kind:'RESUME'});}
export function extendEditorBudget(session,additional) {return append(session,{kind:'EXTEND_BUDGET',additional});}
export function editorReport(s) {
 const coverage=s.sources.map(x=>({id:x.id,kind:x.kind,byteStatus:x.status,sha256:x.sha256??null,readStatus:s.readCoverage.some(v=>v.sourceId===x.id)?'HOST_ATTESTED_READ':'NOT_READ',authorityRank:AUTHORITY_ORDER.indexOf(x.kind)>=0?AUTHORITY_ORDER.indexOf(x.kind)+1:null}));
 const independent=s.review?.mode==='INDEPENDENT_REVIEW';
 const independentPass=independent&&JSON.parse(s.review.reviewText).verdict==='PASS';
 return {runtimeVersion:RUNTIME_VERSION,sessionId:s.sessionId,state:s.state,reason:s.reason,effectiveEditorialPolicies:s.effectiveEditorialPolicies??null,surfacePolicy:s.surfacePolicy??'OFF',displayPolicy:s.displayPolicy??'OFF',seriesDisplayId:s.seriesDisplayLayer?.seriesId??null,seriesDisplayProfile:s.seriesDisplayLayer?.profileId??null,seriesDisplayVersion:s.seriesDisplayLayer?.version??null,seriesDisplaySha:s.seriesDisplayLayer?.sha256??null,seriesDisplayStatus:s.displayReview?.series?.status??(s.seriesDisplayLayer?'PENDING':'NOT_REQUESTED'),seriesReferenceStatus:s.displayReview?.series?.referenceStatus??(s.seriesDisplayLayer?'PENDING':'NOT_APPLICABLE'),displayProfile:s.displayPolicy==='UNIFIED'?DISPLAY_PROFILE:null,displayStatus:s.displayReview?.verdict??(s.displayPolicy==='UNIFIED'?'PENDING':'OFF'),displayAttempts:s.displayAttempts,displayDiagnostics:s.displayReview?.diagnostics?.stat??null,surfaceJudgmentStatus:s.surfaceJudgment?.verdict??(s.route==='FINAL_EDIT'?'PENDING':'NOT_APPLICABLE'),surfaceJudgmentBodySha:s.surfaceJudgment?.bodySha??null,sourcePolicy:s.request.sourcePolicy??'AVAILABLE_ONLY',sourceScope:s.sourceScope??'NOT_APPLICABLE',externalCanonVerification:s.sourceScope==='MANUSCRIPT_ONLY'?'NOT_VERIFIED_NO_EXTERNAL_CANON':'ONLY_RECEIVED_SOURCES_CHECKED',episodeLayerStatus:s.layer?(s.layer.activation.activation_mode==='OFF'?'EXPLICIT_EPISODE_OFF':'CONTRACT_BOUND'):'EPISODE_APPLICATION_NOT_PROVIDED',v28LayerStatus:s.v28Policy?.mode==='OFF'?'EXPLICIT_OFF':s.layer?'APPLIED_EPISODE_CONTRACT':s.v28Plan?(s.lastAudit?.v28Review?'APPLIED_FROM_MANUSCRIPT':'PLANNED_FROM_MANUSCRIPT'):'AWAITING_V28_PLAN',v28PlanSha:s.v28Plan?.sha256??null,runtimeEvidenceStatus:s.state==='SUCCESS_RUNTIME'?'RUNTIME_EVIDENCE_PASS':s.state.startsWith('STOP')?'RUNTIME_EVIDENCE_STOP':s.state.startsWith('HOLD')?'RUNTIME_EVIDENCE_HOLD':'PENDING_TERMINAL',editorialJudgmentStatus:independentPass?'FINAL_EDITOR_PASS_HOST_ATTESTED':independent?'HOLD_EDITOR_REVIEW':s.review?.mode==='EDITOR_FINAL_JUDGMENT'?(s.review.verdict==='PASS'?'FINAL_EDITOR_PASS_HOST_JUDGMENT':'HOLD_EDITOR_REVIEW'):s.review?.mode==='SELF_RECHECK'?'GROUNDED_SELF_RECHECK':'UNTESTED',literaryAutonomyPolicy:s.literaryAutonomyPolicy??'OFF',literaryAutonomy:s.literaryAutonomy??null,sourceCoverage:coverage,designGoals:s.designGoals,goalCoverage:s.lastAudit?.goalCoverage??[],lastAcceptedOutcomeComparison:[...s.branches].reverse().find(b=>b.status==='CONFIRMED')?.recheck?.outcomeComparison??null,rejectedOutcomeCount:s.branches.filter(b=>b.status==='ROLLED_BACK').length,conditionCoverage:s.lastAudit?.conditionCoverage??[],layerCoverage:s.lastAudit?.layerCoverage??[],continuityCoverage:{scope:s.request.continuityScope??'AVAILABLE_SCOPE',checked:coverage.filter(x=>['PRIOR_EP','NEXT_EP'].includes(x.kind)),unprovidedSeries:'UNVERIFIED'},blindReviewStatus:independent&&s.review.blind?'HOST_ATTESTED_BLIND_REVIEW':'UNTESTED',externalReviewStatus:independent?'HOST_SUPPLIED_REVIEW_ARTIFACT_UNAUTHENTICATED':'NOT_PERFORMED',authorUnknownStatus:'UNTESTED_NOT_MACHINE_CERTIFIABLE',baselineSha:s.baseline?.sha256??null,finalBodySha:sha256(body(s)),iterations:s.iteration,branches:s.branches.map(x=>({id:x.id,sha256:x.sha256,status:x.status,parentId:x.parentId})),issues:s.lastAudit?.issues??[],secondPass:s.secondPass?.enabled?{phase:s.secondPass.phase,selection:s.secondPass.selection,audit:s.secondPass.audit,completedBodySha:s.secondPass.completedBodySha??null}:null,possibility:s.possibility?.enabled?{map:s.possibility.map,selection:s.possibility.selection,audit:s.possibility.audit,finalReview:s.possibility.finalReview}:null,knownLimitations:['HOST_INTERNAL_NON_CRYPTOGRAPHIC; hashes do not authenticate a hostile host.','Source reading, fact extraction, semantics and literary judgments are host attestations; the machine checks anchors and data consistency.','Coverage of bodyFacts and whole-text semantic correctness cannot be proven automatically.','No automatic author attribution, complete-consistency or literary quality certification.','In manuscript-only reception, internal text checks are possible but external canon, episode design and series continuity remain UNVERIFIED.']};
}
export {BOOT_READ_ORDER,SKILLS};
