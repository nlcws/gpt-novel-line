import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,until,send,A,nextOutput,finish} from './helpers.js';
import {SERIES_DISPLAY_SCHEMA,freezeSeriesDisplayLayer} from '../src/series-display-layer.js';
const body='鍵を机に置いた。\n「また明日」\n扉は開いたままだった。';
const sample='朝の窓に、光が落ちていた。\n\n「行こう」';
const makeLayer=(name='fiction.serial',version='v001',withReference=true)=>({schema:SERIES_DISPLAY_SCHEMA,seriesId:name,version,profileId:name+'.display.'+version,baseProfile:'TS90_OPEN_BREATH_HOUSE_v001',rules:[
 {id:'NARRATION',domain:'PARAGRAPH',direction:'Natural prose breaths independent of incoming breaks.',boundary:'Do not interrupt one deliberate action.'},
 {id:'VOICES',domain:'DIALOGUE',direction:'Dialogue turns distinguish speakers; quick exchange may be adjacent.',boundary:'Silence requires visible reason.'}
],references:withReference?[{id:'FINAL_01',episodeId:'EP001',status:'APPROVED_FINAL',text:sample,sha256:sha256(sample)}]:[]});
function start({series='fiction.serial',version='v001',refs=true,sourceBody=body}={}){
 const req=request('OFF',sourceBody);delete req.displayPolicy;req.seriesId=series;req.seriesDisplayLayer=makeLayer(series,version,refs);return until(createEditorSession(req),'DISPLAY_STYLE_AUDIT');
}
function answer(s){
 const a=s.pendingAction.payload.assignment,t=s.pendingAction.payload.body;
 const first=A(t,0,Math.min(t.length,15));
 return {bodySha:sha256(t),profileId:a.profileId,assignmentSha:s.pendingAction.payload.assignmentSha,verdict:'PASS',reason:'I compared dialogue and narrative cadence over the entire text.',windows:a.windows.map(w=>({id:w.id,windowSha:w.sha256,actual:A(t,w.anchor.start,Math.min(w.anchor.end,w.anchor.start+15)),verdict:'KEEP',reason:'The beat is deliberately bounded for serial readability.',alternative:'Break at the next focal shift rather than at this action.'})),seriesReview:a.series?{seriesId:a.series.seriesId,profileId:a.series.profileId,layerSha:a.series.layerSha,windowChecks:a.windows.map(w=>({id:w.id,windowSha:w.sha256,verdict:'ALIGNED',reason:'This window follows the series cadence; transitions and dialogue are coherent.',alternative:'Compare a tighter grouping against the adopted visual profile.',actual:A(t,w.anchor.start,Math.min(w.anchor.end,w.anchor.start+15))})),ruleChecks:a.series.rules.map(r=>({id:r.id,ruleSha:r.ruleSha,verdict:'APPLIED',reason:'The current manuscript has a parallel structural cadence, with different semantic content.',alternative:'Move the adjacent break or space, but preserve character intent.',actual:first})),referenceChecks:a.series.references.map(r=>({id:r.id,sha256:r.sha256,verdict:'ALIGNED',reason:'The accepted example and present text both keep a short dialogue turn distinct.',comparison:'The sample pauses between narration and response; this work has a shorter intentional transition.',actual:first}))}:undefined};
}
test('SERIES01 same layer binds profile and independent episode bodies for house + series audit',()=>{
 const s=start();assert.equal(s.state,'DISPLAY_STYLE_AUDIT');assert.equal(s.pendingAction.payload.assignment.profileId,'TS90_OPEN_BREATH_HOUSE_v001');
 assert.equal(s.pendingAction.payload.assignment.series.seriesId,'fiction.serial');
 let n=send(s,answer(s));assert.equal(n.state,'INDEPENDENT_REVIEW_BOUNDARY',n.reason);
 assert.equal(editorReport(n).seriesDisplayStatus,'PASS');assert.equal(editorReport(n).seriesReferenceStatus,'HOST_COMPARED_APPROVED_SAMPLES');
 assert.equal(validateEditorSession(n).decision,'SESSION_VALID');
 const s2=start({sourceBody:'机を見た。\n「そうだね」\n鍵はそこにある。'});
 assert.equal(s2.pendingAction.payload.assignment.series.layerSha,s.pendingAction.payload.assignment.series.layerSha);
 assert.notEqual(s2.pendingAction.payload.bodySha,s.pendingAction.payload.bodySha);
});
test('SERIES02 named series with no series display layer is HOLD, not fake series PASS',()=>{
 const r=request();delete r.displayPolicy;r.seriesId='fiction.serial';const s=createEditorSession(r);
 assert.equal(s.state,'HOLD_MISSING_SOURCE',s.reason);assert.match(s.reason,/SERIES_DISPLAY_LAYER_MISSING/);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('SERIES03 explicit series cannot silently disable display audit',()=>{
 const r=request();r.seriesId='fiction.serial';r.seriesDisplayLayer=makeLayer();
 const s=createEditorSession(r);assert.equal(s.state,'HOLD_MISSING_SOURCE');assert.match(s.reason,/SERIES_DISPLAY_CANNOT_SKIP_SHARED_PROFILE/);
});
test('SERIES04 cross-series profile substitution cannot pass identity gate',()=>{
 const r=request();delete r.displayPolicy;r.seriesId='fiction.another';r.seriesDisplayLayer=makeLayer();const s=createEditorSession(r);
 assert.equal(s.state,'STOP_EVIDENCE');assert.match(s.reason,/SERIES_DISPLAY_IDENTITY_MISMATCH/);
});
test('SERIES05 series rules need independent, body-anchored evidence',()=>{
 const s=start();const o=answer(s);o.seriesReview.ruleChecks.pop();const x=send(s,o);
 assert.equal(x.state,'STOP_EVIDENCE');assert.match(x.reason,/SERIES_DISPLAY_RULE_COVERAGE_REQUIRED/);
 const y=answer(s);y.seriesReview.ruleChecks[0].actual.quote='forged';
 assert.match(send(s,y).reason,/ANCHOR/);
});
test('SERIES05B skipping one series window is rejected even if rule checks pass',()=>{
 const s=start();const o=answer(s);o.seriesReview.windowChecks.pop();const x=send(s,o);assert.match(x.reason,/SERIES_DISPLAY_WINDOW_COVERAGE_REQUIRED/);
});
test('SERIES06 copied stale approved-sample hash is rejected at reception',()=>{
 const r=request();delete r.displayPolicy;r.seriesId='fiction.serial';r.seriesDisplayLayer=makeLayer();r.seriesDisplayLayer.references[0].sha256='0'.repeat(64);
 const s=createEditorSession(r);assert.equal(s.state,'STOP_EVIDENCE');assert.match(s.reason,/SERIES_DISPLAY_REFERENCE_HASH_INVALID/);
});
test('SERIES07 wrong layer binding or missing approved reference judgment is rejected',()=>{
 const s=start();const o=answer(s);o.seriesReview.layerSha='fake';assert.match(send(s,o).reason,/SERIES_DISPLAY_EVIDENCE_BINDING_MISMATCH/);
 const p=answer(s);p.seriesReview.referenceChecks=[];assert.match(send(s,p).reason,/SERIES_DISPLAY_REFERENCE_COVERAGE_REQUIRED/);
});
test('SERIES08 rule REBUILD forces reflow despite whole-work host PASS',()=>{
 const s=start();const o=answer(s);o.seriesReview.ruleChecks[0].verdict='REBUILD';const n=send(s,o);
 assert.equal(n.state,'VISUAL_REFLOW',n.reason);assert.equal(n.displayReview,null);
 assert.equal(n.pendingAction.payload.seriesDisplay.sha256,s.seriesDisplayLayer.sha256);
});
test('SERIES09 series with no approved reference is not labeled cross-episode reference matching',()=>{
 const s=start({refs:false});const n=send(s,answer(s));assert.equal(n.state,'INDEPENDENT_REVIEW_BOUNDARY');
 assert.equal(editorReport(n).seriesReferenceStatus,'NO_APPROVED_REFERENCE_SUPPLIED');
});
test('SERIES10 series version is frozen; series style revisions change SHA',()=>{
 const a=start(),b=start({version:'v002'});
 assert.notEqual(a.seriesDisplayLayer.sha256,b.seriesDisplayLayer.sha256);
 const altered=structuredClone(a);altered.seriesDisplayLayer.version='v999';
 assert.equal(validateEditorSession(altered).decision,'SESSION_INVALID');
});
test('SERIES11 series evidence persists to successful final delivery',()=>{
 let s=start();s=send(s,answer(s));assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY');s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);assert.equal(editorReport(s).seriesDisplayStatus,'PASS');
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('SERIES12 no-series path still requires only universal profile, legacy unchanged',()=>{
 const r=request('OFF',body);delete r.displayPolicy;const s=until(createEditorSession(r),'DISPLAY_STYLE_AUDIT');
 const o=answer(s);delete o.seriesReview;const n=send(s,o);assert.equal(n.state,'INDEPENDENT_REVIEW_BOUNDARY',n.reason);
 assert.equal(editorReport(n).seriesDisplayStatus,'NO_SERIES_DECLARED');
});
