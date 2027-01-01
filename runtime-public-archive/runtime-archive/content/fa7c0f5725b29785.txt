import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,resumeEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,until,send,A,nextOutput} from './helpers.js';
const verdict=s=>({...nextOutput(s),mode:'EDITOR_FINAL_JUDGMENT',bodySha:sha256(s.pendingAction.payload.body),verdict:'PASS',reason:'In the synthetic fixture the causal physical action and dialogue survive; the host explicitly judges this story complete.',designFit:'The given synthetic lock is realized as a stable physical action.',novelQuality:'The brief synthetic scene resolves without a redundant moral.',remainingRisk:'Synthetic test: does not prove quality of a real manuscript.',baselineSha:s.baseline.sha256,finalSha:sha256(s.pendingAction.payload.body),goalIds:s.designGoals.map(g=>g.id),contradictionAudit:'NO_DETECTED_UNRESOLVED',driftAudit:'NO_DETECTED_UNRESOLVED',actual:A(s.pendingAction.payload.body)});
test('v132 director explicit judgment completes with truthful self attribution',()=>{let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');s=send(s,verdict(s));assert.equal(s.state,'FINAL_TERMINAL_AUDIT');s=until(s,'__TERMINAL__');assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(editorReport(s).editorialJudgmentStatus,'FINAL_EDITOR_PASS_HOST_JUDGMENT');assert.equal(editorReport(s).blindReviewStatus,'UNTESTED');});
test('v132 director HOLD blocks terminal and delivery',()=>{let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');s=send(s,{...verdict(s),verdict:'HOLD'});assert.equal(s.state,'HOLD_EDITOR_REVIEW');assert.equal(s.delivery,null);});
test('v132 director cannot conceal unresolved contradiction',()=>{let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');s=send(s,{...verdict(s),driftAudit:'UNKNOWN'});assert.match(s.state,/^STOP/);});
test('v132 director cannot bind another manuscript SHA',()=>{let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');s=send(s,{...verdict(s),baselineSha:'0'.repeat(64)});assert.match(s.state,/^STOP/);});

test('v132 layer SATISFIED cannot cite a different scene from the traced effect',()=>{
 const r=request('SELECT','鍵を机に置いた。\n扉は開いたままだった。');
 let s=createEditorSession(r);
 s=send(s,nextOutput(s));
 const t=s.pendingAction.payload.body,k=t.indexOf('扉');
 const base={event:'鍵の位置と扉の向きを確認。',causality:'前の動作が現在の扉を作る。',role:'物理状態で示す。',characters:['既存人物'],pressure:'既存の境界。',bridge:'次の動作へ。',aftertaste:'扉が残る。'};
 s=send(s,{bodySha:sha256(t),scenes:[{...base,scene_id:'S1',anchor:A(t,0,k),layers:[]},{...base,scene_id:'S2',anchor:A(t,k,t.length),layers:['SURFACE_AXIS']}]});
 const o=nextOutput(s);
 o.layerCoverage[0].actual=A(t,0,3);
 s=send(s,o);
 assert.equal(s.state,'STOP_EVIDENCE');
 assert.equal(s.reason,'LAYER_EFFECT_ANCHOR_OUTSIDE_TRACED_SCENE');
});
