import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256,digest} from '../src/editorial-evidence.js';
import {surfaceAssignment,surfaceWindows} from '../src/surface-judgment.js';
import {request,A,until,send,nextOutput,auditOutput,issue,editOutput,finish} from './helpers.js';
const valid=s=>assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
const start=(body)=>{const r=request('OFF',body);delete r.surfacePolicy;return until(createEditorSession(r),'SURFACE_JUDGMENT');};
const fixture='「その辺は現実的」\n\n　みことが表示へ目を向ける。\n\n　表示が戻った。\n\n　内容は簡潔だった。\n\n　演出時間は短め。\n\n　視覚誘導ははっきり。\n\n「……いいじゃん」';
test('SURF01 default-on full editor must review surface before final title; OFF is explicit compatibility',()=>{
 const v=start(fixture);valid(v);
 assert.equal(v.surfacePolicy,'CONVERGED');assert.equal(v.state,'SURFACE_JUDGMENT');
 assert.equal(v.pendingAction.payload.assignment.bodySha,sha256(fixture));
 let done=send(v,nextOutput(v));valid(done);assert.equal(done.state,'TITLE_DECISION');
 assert.equal(done.surfaceJudgment.verdict,'INTENTIONAL');
 let compat=request('OFF',fixture);compat.surfacePolicy='OFF';
 const old=until(createEditorSession(compat),'TITLE_DECISION');valid(old);assert.equal(old.state,'TITLE_DECISION');
});
test('SURF02 every body window and both independent axes must be assessed, hashes bound',()=>{
 const s=start(fixture.repeat(175));valid(s);
 const w=s.pendingAction.payload.assignment.windows;assert.ok(w.length>=10);
 assert.equal(w[0].anchor.start,0);assert.equal(w.at(-1).anchor.end,s.confirmed.text.length);
 for(let i=1;i<w.length;i++)assert.equal(w[i-1].anchor.end,w[i].anchor.start);
 const output=nextOutput(s);output.decisions.pop();
 const incomplete=send(s,output);valid(incomplete);assert.equal(incomplete.reason,'SURFACE_WHOLE_BODY_COVERAGE_REQUIRED');
 const good=send(s,nextOutput(s));valid(good);assert.equal(good.state,'TITLE_DECISION');
});
test('SURF03 no fake acknowledgement: missing comparison, wrong window anchor and stale SHA denied',()=>{
 const s=start(fixture);const a=nextOutput(s);
 for(const mutation of [
  x=>{x.decisions[0].alternative='';},
  x=>{x.decisions[0].windowSha='not-the-current-window';},
  x=>{x.assignmentSha='old-body';},
 ]){
  const copy=structuredClone(a);mutation(copy);
  const stop=send(s,copy);valid(stop);assert.equal(stop.state,'STOP_EVIDENCE');
 }
});
test('SURF04 REOPEN without grounded prose-motion issue cannot be silently declared fixed',()=>{
 const s=start(fixture),o=nextOutput(s);
 o.decisions[0].verdict='REOPEN';
 const reopened=send(s,o);valid(reopened);assert.equal(reopened.state,'ISSUE_AND_EFFECT_AUDIT');
 assert.equal(reopened.pendingAction.payload.noSilentKeep,true);
 const bypass=send(reopened,auditOutput(reopened));valid(bypass);
 assert.equal(bypass.reason,'SURFACE_REOPEN_WITHOUT_GROUNDED_ISSUE');
});
test('SURF05 a punctuation change uses EDIT_PATCH; re-audits whole body and reopens surface review',()=>{
 let s=start(fixture),o=nextOutput(s);
 o.decisions[0].verdict='REOPEN';s=send(s,o);valid(s);
 const changedIssue=issue(s,'REWRITE','PROSE_MOTION');
 changedIssue.final_anchor=A(s.pendingAction.payload.body);
 s=send(s,auditOutput(s,{decision:'EDIT',issues:[changedIssue]}));valid(s);assert.equal(s.state,'EDIT_PATCH',s.reason);
 const text=s.pendingAction.payload.body,offset=text.indexOf('内容は簡潔だった。');
 assert.ok(offset>=0);
 const patch=editOutput(s,offset,offset+'内容は簡潔だった。'.length,'内容は簡潔だった','REWRITE');
 patch.edits[0].issue_type='PROSE_MOTION';
 s=send(s,patch);valid(s);assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
 s=send(s,auditOutput(s,{post:true}));valid(s);assert.equal(s.state,'SURFACE_JUDGMENT',s.reason);
 assert.notEqual(s.pendingAction.payload.assignment.bodySha,sha256(text));
 s=send(s,nextOutput(s));valid(s);assert.equal(s.state,'TITLE_DECISION');
 s=finish(s);valid(s);assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 const r=editorReport(s);assert.equal(r.surfaceJudgmentStatus,'INTENTIONAL');
 assert.ok(s.confirmed.text.includes('内容は簡潔だった\n'));
});
test('SURF06 counts describe opportunities, never a mandatory punctuation target',()=>{
 const text='右へ曲がって　二つ目の棚\n\nその先には紙があった。\n「いる？」\n『はい』';
 const windows=surfaceWindows(text);assert.equal(windows[0].indicators.periods,1);
 const a=surfaceAssignment(text);assert.equal(a.windows.length,1);assert.equal(a.axes.length,2);
 assert.match(a.instruction,/do not infer quality from punctuation counts/i);
});
