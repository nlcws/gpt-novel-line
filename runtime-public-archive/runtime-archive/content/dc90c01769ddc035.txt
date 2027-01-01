// Default ON for the resident v28 prose filter. Never invent episode-specific activation.
// A plan is a host-made, text-grounded editorial choice, NOT design/canon authority.
import {anchor,digest,hasText,localV28,need,sha256,clone} from './editorial-evidence.js';
import {V28_SHA} from './program.js';
const BASE_AXES=Object.freeze(['SURFACE_AXIS','PRESSURE_AXIS','ROUTING_AXIS']);
export function resolveV28Policy(request,episodeLayer){
 const mode=request.layerUse??'ON';
 need(['ON','OFF'].includes(mode),'LAYER_USE_INVALID');
 if(mode==='OFF'){
  need(request.offExplicit===true && ['USER_EXPLICIT','DESIGN_EXPLICIT'].includes(request.offAuthority) && hasText(request.offReason),'LAYER_OFF_WITHOUT_EXPLICIT_AUTHORITY','HOLD_MISSING_SOURCE');
  need(request.offAuthority!=='DESIGN_EXPLICIT'||episodeLayer!=null,'DESIGN_OFF_SOURCE_MISSING','HOLD_MISSING_SOURCE');
  return {mode:'OFF',origin:'EXPLICIT_REQUEST',reason:request.offReason,v28Sha:V28_SHA};
 }
 if(episodeLayer?.activation?.activation_mode==='OFF')return {mode:'OFF',origin:'EXPLICIT_EPISODE_CONTRACT',reason:'Verified episode application selects OFF.',v28Sha:V28_SHA};
 return {mode:'ON',origin:episodeLayer?'EPISODE_CONTRACT_PLUS_V28':'RESIDENT_V28_DEFAULT',v28Sha:V28_SHA};
}
export function requiresV28ProsePlan(s){return s.route==='FINAL_EDIT'&&s.v28Policy?.mode==='ON'&&!s.layer;}
export function freezeV28Plan(s,provided,body){
 need(provided && provided.bodySha===sha256(body) && provided.v28Sha===V28_SHA,'V28_PLAN_REQUIRED');
 need(provided.mode==='MANUSCRIPT_GROUNDED' && hasText(provided.reason),'V28_PLAN_MODE_OR_REASON_INVALID');
 need(Array.isArray(provided.axes) && provided.axes.length>=BASE_AXES.length,'V28_PLAN_AXES_REQUIRED');
 const found=new Set(),doc=localV28();
 for(const x of provided.axes){
  need(hasText(x.field) && !found.has(x.field),'V28_FIELD_DUPLICATE_OR_INVALID');found.add(x.field);
  need(/^[A-Z][A-Z_0-9]*$/.test(x.field)&&doc.includes(x.field+':'),'V28_FIELD_NOT_IN_CANON');
  need(hasText(x.expectedEffect)&&hasText(x.reason),'V28_PLAN_EFFECT_REQUIRED');
  anchor(body,x.actual);
  need(x.actual.quote.trim().length>0,'V28_PLAN_EMPTY_BODY_EVIDENCE');
 }
 need(BASE_AXES.every(k=>found.has(k)),'V28_CORE_AXES_NOT_SELECTED');
 return {...clone(provided),sha256:digest(provided)};
}
export function verifyV28Review(s,review,body){
 if(!requiresV28ProsePlan(s))return;
 need(s.v28Plan && review && review.planSha===s.v28Plan.sha256 && review.bodySha===sha256(body),'V28_REVIEW_REQUIRED');
 need(Array.isArray(review.items) && digest(review.items.map(x=>x.field).sort())===digest(s.v28Plan.axes.map(x=>x.field).sort()),'V28_REVIEW_COVERAGE_MISMATCH');
 for(const x of review.items){
  need(['SATISFIED','INTENTIONAL_KEEP','NEEDS_EDIT','UNVERIFIED'].includes(x.verdict)&&hasText(x.reason),'V28_REVIEW_VERDICT_INVALID');
  anchor(body,x.actual);
  need(x.actual.quote.trim().length>0,'V28_REVIEW_EVIDENCE_EMPTY');
  if(['NEEDS_EDIT','UNVERIFIED'].includes(x.verdict))need(Array.isArray(x.issueIds)&&x.issueIds.length>0,'V28_UNRESOLVED_WITHOUT_ISSUE');
 }
}
