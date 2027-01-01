import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {displayDiagnostics,displayAssignment,assessDisplay,DISPLAY_PROFILE} from '../src/display-discipline.js';
import {request,until,send,A,nextOutput,auditOutput,finish} from './helpers.js';
const fixture='鍵を置いた。\n「また明日」\n扉は開いたままだった。';
const start=(text=fixture)=>{const r=request('OFF',text);delete r.displayPolicy;return until(createEditorSession(r),'DISPLAY_STYLE_AUDIT');};
const result=(s,verdict='PASS')=>{const a=s.pendingAction.payload.assignment,t=s.pendingAction.payload.body;return {bodySha:sha256(t),profileId:DISPLAY_PROFILE,assignmentSha:s.pendingAction.payload.assignmentSha,verdict,reason:'Reviewed all sections against shared house-style visual grammar.',windows:a.windows.map(w=>({id:w.id,windowSha:w.sha256,actual:A(t,w.anchor.start,Math.min(w.anchor.end,w.anchor.start+Math.min(25,w.anchor.end-w.anchor.start))),verdict:'KEEP',reason:'A distinct reader-sized beat or deliberately connected dialogue is presented with a consistent house grammar.',alternative:'Rearrange the line boundaries and recheck context if this beat is too tight.'}))};};
test('HOUSE01 default unified profile runs independently of source layout; legacy explicit OFF allowed',()=>{
 const s=start();assert.equal(s.state,'DISPLAY_STYLE_AUDIT',s.reason);assert.equal(s.displayPolicy,'UNIFIED');assert.equal(s.pendingAction.payload.assignment.profileId,DISPLAY_PROFILE);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 const next=send(s,result(s));assert.equal(next.state,'INDEPENDENT_REVIEW_BOUNDARY',next.reason);assert.equal(editorReport(next).displayStatus,'PASS');
 let r=request('OFF',fixture);r.displayPolicy='OFF';const old=until(createEditorSession(r),'INDEPENDENT_REVIEW_BOUNDARY');assert.equal(old.state,'INDEPENDENT_REVIEW_BOUNDARY');
});
test('HOUSE02 shared style flags old source-inherited density and partially spaced source',()=>{
 const t=('歩いて止まり、顔を見た。\n'.repeat(85));
 assert.ok(displayDiagnostics(t).flags.includes('OVERSIZED_READING_BLOCK'));
 const uneven=('床の端にある小さな光を追って歩く。\n'.repeat(110));
 const blocks=uneven.split('\n').filter(Boolean).map(x=>x+'\n').join('\n');
 assert.equal(displayDiagnostics(blocks).flags.length,0);
 const denseBlocks=Array.from({length:40},()=>('長い説明が繰り返される。'.repeat(12))).join('\n\n');
 assert.ok(displayDiagnostics(denseBlocks).notices.includes('REVIEW_WHOLE_WORK_PROSE_DENSITY'));
 assert.ok(!displayDiagnostics(denseBlocks).flags.includes('WHOLE_WORK_DENSE_LAYOUT'));
});
test('HOUSE03 evidence cannot skip windows or forge profile/hash',()=>{
 const s=start();const o=result(s);o.profileId='ANOTHER';let invalid=send(s,o);assert.equal(invalid.state,'STOP_EVIDENCE');
 const p=result(s);p.windows.pop();invalid=send(s,p);assert.equal(invalid.reason,'DISPLAY_WINDOW_COVERAGE_REQUIRED');
});
test('HOUSE04 even host PASS reopens when density violates shared layout guard',()=>{
 const text='時計を見る。\n'.repeat(150);const s=start(text);const o=result(s);
 assert.equal(s.state,'DISPLAY_STYLE_AUDIT',s.reason);
 assert.ok(s.pendingAction.payload.assignment.diagnostics.flags.length);
 const next=send(s,o);assert.equal(next.state,'VISUAL_REFLOW',next.reason);assert.equal(next.displayReview,null);
 assert.equal(next.pendingAction.payload.doNotMirrorBaselineSpacing,true);
});
test('HOUSE05 reflow changes cannot smuggle punctuation through uniform formatting',()=>{
 const s=start();const out=result(s);assert.equal(send(s,out).state,'INDEPENDENT_REVIEW_BOUNDARY');
 const r=request('OFF',fixture);delete r.displayPolicy;
 const before=until(createEditorSession(r),'VISUAL_REFLOW');
 const t=before.pendingAction.payload.body;
 const wrong=t.replace('。','');
 const stopped=send(before,{baseSha:sha256(t),body:wrong,bodySha:sha256(wrong)});
 assert.match(stopped.reason,/VISUAL_REFLOW_LEXICAL_CHANGE/);
});

test('HOUSE06 dense layout reflows, rebinds evidence and passes on new presentation',()=>{
 const text='時計を見る。\n'.repeat(85);
 let s=start(text);s=send(s,result(s));
 assert.equal(s.state,'VISUAL_REFLOW');
 const t=s.pendingAction.payload.body,next=t.replace(/\n/g,'\n\n');
 s=send(s,{baseSha:sha256(t),body:next,bodySha:sha256(next)});
 assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND',s.reason);
 s=send(s,auditOutput(s,{post:true}));
 assert.equal(s.state,'DISPLAY_STYLE_AUDIT',s.reason);
 assert.deepEqual(s.pendingAction.payload.assignment.diagnostics.flags,[]);
 s=send(s,result(s));assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY',s.reason);
 s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
