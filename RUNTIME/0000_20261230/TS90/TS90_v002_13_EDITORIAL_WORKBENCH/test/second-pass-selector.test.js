import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,resumeEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,digest} from '../src/editorial-evidence.js';
import {request,until,send,scenes,A,auditOutput,issue,editOutput,nextOutput} from './helpers.js';
import {SECOND_PASS_METHODS} from '../src/second-pass-selector.js';
const methods=Object.keys(SECOND_PASS_METHODS);
function start(){const r=request();r.secondPassPolicy='ADAPTIVE';const s=until(createEditorSession(r),'SECOND_PASS_SELECT');assert.equal(s.state,'SECOND_PASS_SELECT',s.reason);return s;}
function selection(s,chosen=[],mutate=x=>x){
 const current=s.confirmed.text;const baseline=s.baseline.text;
 const assessments=methods.map(method=>({method,signal:SECOND_PASS_METHODS[method].signal,verdict:chosen.includes(method)?'APPLY':'SKIP',reason:chosen.includes(method)?'Observed a possible issue in the quoted current prose.':'Reviewed the current prose: no issue evidenced in this test.',expectedEffect:'Preserve the scene objective and avoid unsupported changes.',...(chosen.includes(method)?{evidence:[{scope:'CURRENT',anchor:A(current,0,Math.min(10,current.length))},...(method==='E'?[{scope:'BASELINE',anchor:A(baseline,0,Math.min(10,baseline.length))}]:[])],...(method==='D'?{goalIds:[s.designGoals[0].id]}:{})}:{})}));
 return mutate({bodySha:sha256(current),baselineSha:s.baseline.sha256,assessments,selectedMethods:chosen,rationale:'Deterministic, anchored host review of each method.',frozen:true});
}
test('legacy FINAL_EDIT remains unchanged when secondPassPolicy absent',()=>{let s=until(createEditorSession(request()),'TITLE_DECISION');assert.equal(s.state,'TITLE_DECISION');assert.equal(s.secondPass.enabled,false);});
test('no triggered methods safely closes selection and continues final gates',()=>{let s=start();s=send(s,selection(s));assert.equal(s.state,'TITLE_DECISION',s.reason);assert.equal(s.secondPass.phase,'COMPLETE');assert.deepEqual(s.secondPass.selection.selectedMethods,[]);assert.equal(validateEditorSession(JSON.parse(JSON.stringify(s))).decision,'SESSION_VALID');});
test('multiple grounded methods trigger only selected second-pass audit',()=>{let s=start();s=send(s,selection(s,['A','D','E']));assert.equal(s.state,'SECOND_PASS_AUDIT',s.reason);assert.deepEqual(s.secondPass.selection.selectedMethods,['A','D','E']);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');const o={...auditOutput(s),selectionSha:s.secondPass.selection.sha256,methodResults:['A','D','E'].map(method=>({method,verdict:'KEEP',issueIds:[],reason:'No new supported defect on the synthetic reread.',actual:A(s.confirmed.text)}))};s=send(s,o);assert.equal(s.state,'TITLE_DECISION',s.reason);assert.equal(s.secondPass.phase,'COMPLETE');assert.equal(validateEditorSession(s).decision,'SESSION_VALID');});
test('all five can be selected with real source anchors',()=>{let s=start();s=send(s,selection(s,methods));assert.equal(s.state,'SECOND_PASS_AUDIT',s.reason);assert.deepEqual(s.secondPass.selection.selectedMethods,methods);});
test('refuse selector verdict UNKNOWN rather than silently discard uncertainty',()=>{let s=start();s=send(s,selection(s,[],o=>{o.assessments[2].verdict='UNVERIFIED';return o;}));assert.equal(s.state,'HOLD_EDITOR_REVIEW');assert.match(s.reason,/SECOND_PASS_UNVERIFIED/);});
test('refuse ungrounded APPLY and unsupported E without baseline provenance',()=>{
 let s=start();let out=selection(s,['B'],o=>{o.assessments[1].evidence[0].anchor.quote='invented';return o;});s=send(s,out);assert.match(s.state,/STOP|HOLD/);
 s=start();s=send(s,selection(s,['E'],o=>{o.assessments[4].evidence=o.assessments[4].evidence.slice(0,1);return o;}));assert.match(s.reason,/SECOND_PASS_E_BASELINE_REQUIRED/);
});
test('refuse missing designGoal and altered selection list',()=>{
 let s=start();s=send(s,selection(s,['D'],o=>{delete o.assessments[3].goalIds;return o;}));assert.match(s.reason,/SECOND_PASS_D_GOAL_REQUIRED/);
 s=start();s=send(s,selection(s,['B'],o=>{o.selectedMethods=['A'];return o;}));assert.match(s.reason,/SECOND_PASS_SELECTION_MISMATCH/);
});
test('refuse method omissions, duplicate method, and obsolete SHA',()=>{
 let s=start();s=send(s,selection(s,[],o=>{o.assessments.pop();return o;}));assert.match(s.reason,/SECOND_PASS_ASSESSMENT_COVERAGE/);
 s=start();s=send(s,selection(s,[],o=>{o.assessments[4]=o.assessments[0];return o;}));assert.match(s.reason,/SECOND_PASS_METHOD_INVALID/);
 s=start();s=send(s,selection(s,[],o=>{o.bodySha='0'.repeat(64);return o;}));assert.match(s.reason,/SECOND_PASS_SELECTION_STALE_SHA/);
});
test('second-pass audit must cover every selected method and match frozen SHA',()=>{
 let s=start();s=send(s,selection(s,['B','C']));
 let o={...auditOutput(s),selectionSha:s.secondPass.selection.sha256,methodResults:[{method:'B',verdict:'KEEP',issueIds:[],reason:'Synthetic verified.',actual:A(s.confirmed.text)}]};
 let stopped=send(s,o);assert.match(stopped.reason,/SECOND_PASS_METHOD_COVERAGE/);
 o.methodResults.push({method:'C',verdict:'KEEP',issueIds:[],reason:'Synthetic verified.',actual:A(s.confirmed.text)});
 o.selectionSha='wrong';stopped=send(s,o);assert.match(stopped.reason,/SECOND_PASS_SELECTION_HASH_MISMATCH/);
});
test('tamper with frozen selection snapshot fails replay',()=>{let s=start();s=send(s,selection(s,['A']));const clone=structuredClone(s);clone.secondPass.selection.selectedMethods=['B'];assert.equal(validateEditorSession(clone).decision,'SESSION_INVALID');});
test('adaptive policy is isolated from non-FINAL routes',()=>{const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:0,end:1}];r.secondPassPolicy='ADAPTIVE';const s=createEditorSession(r);assert.equal(s.state,'STOP_EVIDENCE');assert.match(s.reason,/SECOND_PASS_REQUIRES_FINAL_EDIT/);});

test('second pass supports real EDIT_PATCH and a complete post-edit recheck before finalization',()=>{
 let s=start();s=send(s,selection(s,['B']));
 const finding=issue(s,'REWRITE','INERT');
 const o={...auditOutput(s,{decision:'EDIT',issues:[finding]}),
  selectionSha:s.secondPass.selection.sha256,
  methodResults:[{method:'B',verdict:'EDIT_NEEDED',issueIds:[finding.issue_id],reason:'Physical trace identifies a concrete anchored issue.',actual:A(s.confirmed.text)}]};
 s=send(s,o);assert.equal(s.state,'EDIT_PATCH',s.reason);
 const original='鍵を机に置いた。';
 s=send(s,editOutput(s,0,original.length,'鍵をそっと机に置いた。','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
 s=send(s,auditOutput(s,{post:true}));
 assert.equal(s.state,'TITLE_DECISION',s.reason);
 assert.equal(s.secondPass.phase,'COMPLETE');
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});

test('selected-method KEEP proceeds through complete finalization with selector reported',()=>{
 let s=start();s=send(s,selection(s,['C','D']));
 const audit={...auditOutput(s),selectionSha:s.secondPass.selection.sha256,
 methodResults:['C','D'].map(method=>({method,verdict:'KEEP',issueIds:[],reason:'No new concrete issue in this synthetic audit.',actual:A(s.confirmed.text)}))};
 s=send(s,audit);assert.equal(s.state,'TITLE_DECISION');
 for(let count=0;count<15&&s.pendingAction;count++)s=send(s,nextOutput(s));
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 assert.deepEqual(s.delivery&&Object.keys(s.delivery.files).sort(),['TMP_TS90_FINAL_BODY.txt','TMP_TS90_WORK_REPORT.json']);
 const report=JSON.parse(s.delivery.files['TMP_TS90_WORK_REPORT.json']);
 assert.deepEqual(report.secondPass.selection.selectedMethods,['C','D']);
 assert.equal(report.secondPass.phase,'COMPLETE');
});
