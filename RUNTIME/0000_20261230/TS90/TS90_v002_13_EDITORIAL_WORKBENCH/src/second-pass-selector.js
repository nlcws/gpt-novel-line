// Editorial host supplies classifications. This module validates provenance and
// deterministically freezes the selected set; it does not infer prose quality.
import {sha256,digest,anchor,need,hasText} from './editorial-evidence.js';

export const SECOND_PASS_METHODS=Object.freeze({
 A:Object.freeze({signal:'READING_FRICTION',label:'Reader friction / flow'}),
 B:Object.freeze({signal:'PHYSICAL_TIMELINE',label:'Physical and temporal continuity'}),
 C:Object.freeze({signal:'SCENE_FUNCTION',label:'Scene function and functional repetition'}),
 D:Object.freeze({signal:'DESIGN_GOAL',label:'Design objective and reader outcome'}),
 E:Object.freeze({signal:'LOSS_RECOVERY',label:'Original-vs-edited loss recovery'})
});
const ids=Object.keys(SECOND_PASS_METHODS);
const same=(x,y)=>digest(x)===digest(y);
function sourcedAnchor(s,e){
 need(e&&typeof e==='object'&&!Array.isArray(e),'SECOND_PASS_EVIDENCE_REQUIRED');
 let text;
 if(e.scope==='CURRENT')text=s.confirmed.text;
 else if(e.scope==='BASELINE')text=s.baseline.text;
 else if(e.scope==='SOURCE'){
  const src=s.sources.find(x=>x.id===e.sourceId&&x.status==='MACHINE_BYTES_PRESENT');
  need(src,'SECOND_PASS_SOURCE_UNAVAILABLE');text=src.text;
 } else need(false,'SECOND_PASS_EVIDENCE_SCOPE_INVALID');
 anchor(text,e.anchor);
 need(e.anchor.quote.trim().length>=2,'SECOND_PASS_ANCHOR_TOO_THIN');
 return e.scope;
}
export function freezeSecondPassSelection(s,o){
 need(s.route==='FINAL_EDIT'&&s.secondPass?.phase==='SELECTING','SECOND_PASS_WRONG_PHASE');
 need(o&&o.bodySha===sha256(s.confirmed.text)&&o.baselineSha===s.baseline.sha256,
  'SECOND_PASS_SELECTION_STALE_SHA');
 need(Array.isArray(o.assessments)&&o.assessments.length===ids.length,'SECOND_PASS_ASSESSMENT_COVERAGE');
 const covered=new Set();
 for(const a of o.assessments){
  need(a&&Object.hasOwn(SECOND_PASS_METHODS,a.method)&&!covered.has(a.method),'SECOND_PASS_METHOD_INVALID');covered.add(a.method);
  need(a.signal===SECOND_PASS_METHODS[a.method].signal,'SECOND_PASS_SIGNAL_MISMATCH');
  need(['APPLY','SKIP','UNVERIFIED'].includes(a.verdict),'SECOND_PASS_VERDICT_INVALID');
  need(hasText(a.reason)&&hasText(a.expectedEffect),'SECOND_PASS_REASON_REQUIRED');
  if(a.verdict==='APPLY'){
   need(Array.isArray(a.evidence)&&a.evidence.length>0,'SECOND_PASS_EVIDENCE_MISSING');
   const scopes=a.evidence.map(e=>sourcedAnchor(s,e));
   need(scopes.includes('CURRENT'),'SECOND_PASS_CURRENT_EVIDENCE_REQUIRED');
   if(a.method==='E')need(scopes.includes('BASELINE'),'SECOND_PASS_E_BASELINE_REQUIRED');
   if(a.method==='D')need(Array.isArray(a.goalIds)&&a.goalIds.length>0&&a.goalIds.every(id=>s.designGoals.some(g=>g.id===id)), 'SECOND_PASS_D_GOAL_REQUIRED');
  } else if(a.verdict==='SKIP'){
   // A bounded negative judgment: source text and concrete rationale remain host-owned.
   need(a.evidence==null||Array.isArray(a.evidence),'SECOND_PASS_SKIP_EVIDENCE_INVALID');
   for(const e of a.evidence??[])sourcedAnchor(s,e);
  } else need(false,'SECOND_PASS_UNVERIFIED_MUST_HOLD','HOLD_EDITOR_REVIEW');
 }
 const selected=ids.filter(id=>o.assessments.some(x=>x.method===id&&x.verdict==='APPLY'));
 need(Array.isArray(o.selectedMethods)&&same(o.selectedMethods,selected),'SECOND_PASS_SELECTION_MISMATCH');
 need(hasText(o.rationale)&&o.frozen===true,'SECOND_PASS_FREEZE_REQUIRED');
 return {schema:'TS90_ADAPTIVE_SECOND_PASS_SELECTION_v001',
  firstPassBodySha:o.bodySha,baselineSha:o.baselineSha,assessments:o.assessments,
  selectedMethods:selected,rationale:o.rationale,status:'FROZEN',sha256:digest({firstPassBodySha:o.bodySha,baselineSha:o.baselineSha,assessments:o.assessments,selectedMethods:selected,rationale:o.rationale})};
}
export function validateSecondPassAudit(s,o,checked){
 need(s.secondPass?.phase==='SECOND_PASS'&&s.secondPass.selection?.status==='FROZEN','SECOND_PASS_NOT_SELECTED');
 const selected=s.secondPass.selection.selectedMethods;
 need(o.selectionSha===s.secondPass.selection.sha256,'SECOND_PASS_SELECTION_HASH_MISMATCH');
 need(Array.isArray(o.methodResults)&&o.methodResults.length===selected.length,'SECOND_PASS_METHOD_COVERAGE_MISSING');
 const seen=new Set();
 for(const r of o.methodResults){
  need(r&&selected.includes(r.method)&&!seen.has(r.method),'SECOND_PASS_METHOD_RESULT_INVALID');seen.add(r.method);
  need(['EDIT_NEEDED','KEEP'].includes(r.verdict)&&hasText(r.reason),'SECOND_PASS_METHOD_RESULT_INCOMPLETE');
  need(Array.isArray(r.issueIds)&&new Set(r.issueIds).size===r.issueIds.length,'SECOND_PASS_METHOD_ISSUES_INVALID');
  anchor(s.confirmed.text,r.actual);
  if(r.verdict==='EDIT_NEEDED')need(r.issueIds.length>0,'SECOND_PASS_EDIT_WITHOUT_ISSUE');
  else need(r.issueIds.length===0,'SECOND_PASS_KEEP_WITH_ISSUES');
  for(const id of r.issueIds){
   const issue=checked.issues.find(x=>x.issue_id===id);
   need(issue&&['OPEN','UNVERIFIED'].includes(issue.disposition),'SECOND_PASS_ISSUE_NOT_OPEN:'+id);
  }
 }
 const all=new Set(o.methodResults.flatMap(r=>r.issueIds));
 const open=checked.issues.filter(i=>['OPEN','UNVERIFIED'].includes(i.disposition));
 need(open.every(i=>all.has(i.issue_id)),'SECOND_PASS_OPEN_ISSUE_UNASSIGNED');
 if(o.decision==='EDIT')need(all.size>0,'SECOND_PASS_EDIT_WITHOUT_FINDINGS');
 if(o.decision==='KEEP')need(all.size===0,'SECOND_PASS_KEEP_WITH_FINDINGS');
 return {bodySha:checked.bodySha,selectionSha:o.selectionSha,methodResults:o.methodResults};
}
