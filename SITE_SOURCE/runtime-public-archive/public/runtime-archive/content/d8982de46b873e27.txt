// Second-pass divergent thinking protocol. This is a host-authored,
// source-anchored exploration record, not a numeric quality rater.
import {sha256,digest,anchor,need,hasText} from './editorial-evidence.js';

export const POSSIBILITY_MODES=Object.freeze([
 'KEEP','LOCAL','RESTRUCTURE','RESTORE','FULL_REWRITE','OPEN'
]);
const FEASIBILITY=['VIABLE','REJECTED'];
function grounded(s,e){
 need(e&&typeof e==='object'&&!Array.isArray(e),'POSSIBILITY_EVIDENCE_REQUIRED');
 let text;
 if(e.scope==='CURRENT')text=s.confirmed.text;
 else if(e.scope==='BASELINE')text=s.baseline.text;
 else if(e.scope==='SOURCE'){
  const item=s.sources.find(x=>x.id===e.sourceId&&x.status==='MACHINE_BYTES_PRESENT'&&s.readCoverage.some(r=>r.sourceId===x.id));
  need(item,'POSSIBILITY_UNREAD_SOURCE');text=item.text;
 }else need(false,'POSSIBILITY_EVIDENCE_SCOPE');
 anchor(text,e.anchor);
 need(e.anchor.quote.trim().length>=2,'POSSIBILITY_ANCHOR_TOO_THIN');
 return e.scope;
}
export function freezePossibilityMap(s,o){
 need(s.route==='FINAL_EDIT'&&s.secondPass?.phase==='EXPLORING','POSSIBILITY_WRONG_PHASE');
 need(o&&o.bodySha===sha256(s.confirmed.text)&&o.baselineSha===s.baseline.sha256,'POSSIBILITY_STALE_SOURCE');
 need(Array.isArray(o.options)&&o.options.length>=3&&o.options.length<=16,'POSSIBILITY_OPTION_COVERAGE');
 const ids=new Set(),modes=new Set();let keepCount=0;
 for(const p of o.options){
  need(p&&typeof p==='object'&&!Array.isArray(p)&&typeof p.id==='string'&&/^[A-Z][A-Z0-9_]{1,39}$/.test(p.id)&&!ids.has(p.id),'POSSIBILITY_OPTION_ID');
  ids.add(p.id);
  need(POSSIBILITY_MODES.includes(p.mode),'POSSIBILITY_MODE_INVALID');modes.add(p.mode);
  need(FEASIBILITY.includes(p.feasibility),'POSSIBILITY_FEASIBILITY_INVALID');
  need(hasText(p.reason)&&hasText(p.readerEffect)&&hasText(p.lossRisk),'POSSIBILITY_TRADEOFF_REQUIRED');
  need(Array.isArray(p.evidence)&&p.evidence.length>0,'POSSIBILITY_EVIDENCE_MISSING');
  const scopes=p.evidence.map(e=>grounded(s,e));
  need(scopes.includes('CURRENT'),'POSSIBILITY_CURRENT_ANCHOR_MISSING');
  if(p.mode==='RESTORE'&&p.feasibility==='VIABLE')need(scopes.includes('BASELINE'),'POSSIBILITY_RESTORE_NEEDS_ORIGINAL');
  if(p.mode==='OPEN')need(hasText(p.openDirection),'POSSIBILITY_OPEN_DIRECTION_REQUIRED');
  if(p.mode==='KEEP'){
   keepCount++;
   need(p.feasibility==='VIABLE','POSSIBILITY_KEEP_MUST_BE_VIABLE');
  }
 }
 need(keepCount===1&&modes.size>=3,'POSSIBILITY_DIVERGENCE_REQUIRED');
 need(ids.has(o.preferredId)&&hasText(o.preferenceReason)&&o.frozen===true,'POSSIBILITY_DECISION_REQUIRED');
 need(o.options.find(p=>p.id===o.preferredId).feasibility==='VIABLE','POSSIBILITY_SELECTED_REJECTED');
 need(Array.isArray(o.comparisons)&&o.comparisons.length===o.options.length,'POSSIBILITY_COMPARISON_COVERAGE');
 const compared=new Set();
 for(const c of o.comparisons){
  need(c&&ids.has(c.id)&&!compared.has(c.id)&&hasText(c.gain)&&hasText(c.cost)&&hasText(c.whyNotOrWhy),'POSSIBILITY_COMPARISON_INCOMPLETE');
  compared.add(c.id);
 }
 need(o.uncertainty==='RESOLVED'||o.uncertainty==='UNRESOLVED','POSSIBILITY_UNCERTAINTY_REQUIRED');
 need(o.uncertainty==='RESOLVED','POSSIBILITY_UNRESOLVED_MUST_HOLD','HOLD_EDITOR_REVIEW');
 const record={schema:'TS90_POSSIBILITY_MAP_v001',bodySha:o.bodySha,baselineSha:o.baselineSha,options:o.options,
  preferredId:o.preferredId,preferenceReason:o.preferenceReason,comparisons:o.comparisons,uncertainty:o.uncertainty,status:'FROZEN'};
 record.sha256=digest(record);
 return record;
}
export function checkPossibilitySelector(s,o){
 if(!s.possibility?.enabled)return null;
 const map=s.possibility.map;
 need(map&&map.status==='FROZEN','POSSIBILITY_NOT_FROZEN');
 need(o.possibilityMapSha===map.sha256,'POSSIBILITY_SELECTOR_MAP_MISMATCH');
 need(typeof o.chosenPathId==='string'&&map.options.some(p=>p.id===o.chosenPathId&&p.feasibility==='VIABLE'),'POSSIBILITY_UNKNOWN_SELECTED_PATH');
 need(hasText(o.pathChoiceReason),'POSSIBILITY_SELECTOR_CHOICE_REASON');
 if(o.chosenPathId!==map.preferredId)need(hasText(o.changeOfMindReason),'POSSIBILITY_PREFERENCE_PIVOT_REASON');
 const chosen=map.options.find(p=>p.id===o.chosenPathId);
 if(o.selectedMethods.length===0&&chosen.mode!=='KEEP')
  need(hasText(o.noEditReason),'POSSIBILITY_NONKEEP_WITHOUT_AUDIT_REASON');
 return {mapSha:map.sha256,chosenPathId:o.chosenPathId,pathChoiceReason:o.pathChoiceReason,changeOfMindReason:o.changeOfMindReason??null,noEditReason:o.noEditReason??null};
}
export function checkPossibilityAudit(s,o){
 if(!s.possibility?.enabled)return null;
 const p=o.pathOutcome;
 need(p&&p.mapSha===s.possibility.map.sha256&&p.pathId===s.possibility.selection.chosenPathId,'POSSIBILITY_AUDIT_BINDING');
 need(['FOLLOW','KEEP','PIVOT'].includes(p.verdict)&&hasText(p.reason),'POSSIBILITY_AUDIT_VERDICT');
 anchor(s.confirmed.text,p.actual);
 if(p.verdict==='PIVOT')need(hasText(p.newDirection)&&hasText(p.pivotReason),'POSSIBILITY_PIVOT_UNDOCUMENTED');
 return {mapSha:p.mapSha,pathId:p.pathId,verdict:p.verdict,reason:p.reason,...(p.verdict==='PIVOT'?{newDirection:p.newDirection,pivotReason:p.pivotReason}:{})};
}

export function checkPossibilityFinalReview(s,o){
 if(!s.possibility?.enabled)return null;
 const f=o.possibilityFinalReview, m=s.possibility.map;
 need(f&&m&&s.possibility.selection&&f.mapSha===m.sha256&&f.firstPassBodySha===m.bodySha&&f.finalBodySha===sha256(s.confirmed.text),'POSSIBILITY_FINAL_BINDING');
 need(Array.isArray(f.optionReviews)&&f.optionReviews.length===m.options.length,'POSSIBILITY_FINAL_COVERAGE');
 const ids=new Set(),known=new Set(m.options.map(x=>x.id));
 for(const r of f.optionReviews){
  need(r&&known.has(r.id)&&!ids.has(r.id)&&['USED','NOT_USED','UNTESTED'].includes(r.disposition)&&hasText(r.gain)&&hasText(r.loss)&&hasText(r.reason),'POSSIBILITY_FINAL_OPTION_INVALID');
  ids.add(r.id);
 }
 need(known.has(f.finalChoiceId)||f.finalChoiceId==='NEW_DIRECTION','POSSIBILITY_FINAL_CHOICE_INVALID');
 need(hasText(f.finalReason)&&hasText(f.remainingRisks)&&f.unresolvedMeaningfulIssue===false,'POSSIBILITY_FINAL_JUDGMENT_REQUIRED','HOLD_EDITOR_REVIEW');
 if(f.finalChoiceId!==s.possibility.selection.chosenPathId)need(hasText(f.changeReason),'POSSIBILITY_FINAL_CHANGE_REASON_REQUIRED');
 if(f.finalChoiceId==='NEW_DIRECTION')need(hasText(f.newDirection),'POSSIBILITY_FINAL_NEW_DIRECTION_REQUIRED');
 anchor(s.confirmed.text,f.actual);
 return {mapSha:m.sha256,finalBodySha:f.finalBodySha,finalChoiceId:f.finalChoiceId,optionReviews:f.optionReviews,
  finalReason:f.finalReason,remainingRisks:f.remainingRisks,changeReason:f.changeReason??null,newDirection:f.newDirection??null};
}
