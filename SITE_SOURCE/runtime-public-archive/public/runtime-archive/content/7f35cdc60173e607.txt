import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {send,nextOutput,until,finish} from './helpers.js';
import {V28_SHA} from '../src/program.js';
const manuscript={secondPassPolicy:'OFF',possibilityPolicy:'OFF',intent:'FINAL_EDIT',episodeId:'GENERIC_NO_PACK',body:'右へ曲がって　二つ目の棚\n\nそこにあったのは紙だった\n\n「……ここじゃなかったっけ」'};
const valid=s=>assert.equal(validateEditorSession(s).decision,'SESSION_VALID');

test('V28ON01 no EP_LAYER -> v28 ON without fabrication of an episode-specific contract',()=>{
 const s=createEditorSession(manuscript);valid(s);
 assert.equal(s.v28Policy.mode,'ON');assert.equal(s.v28Policy.origin,'RESIDENT_V28_DEFAULT');
 assert.equal(s.layer,null);assert.equal(s.pendingAction.payload.v28Policy.v28Sha,V28_SHA);
 const mapped=until(s,'WHOLE_TEXT_SCENE_MAP');valid(mapped);
 assert.equal(mapped.pendingAction.payload.v28PlanRequired,true);
 const o=nextOutput(mapped);assert.deepEqual(o.v28ProsePlan.axes.map(x=>x.field),['SURFACE_AXIS','PRESSURE_AXIS','ROUTING_AXIS']);
 const audited=send(mapped,o);valid(audited);
 assert.equal(audited.state,'ISSUE_AND_EFFECT_AUDIT');assert.ok(audited.pendingAction.payload.v28Plan);
 const end=finish(audited);valid(end);assert.equal(end.state,'SUCCESS_RUNTIME');
 const r=editorReport(end);assert.equal(r.episodeLayerStatus,'EPISODE_APPLICATION_NOT_PROVIDED');
 assert.equal(r.v28LayerStatus,'APPLIED_FROM_MANUSCRIPT');assert.equal(r.externalCanonVerification,'NOT_VERIFIED_NO_EXTERNAL_CANON');
});
test('V28ON02 missing plan cannot silently proceed',()=>{
 const s=until(createEditorSession(manuscript),'WHOLE_TEXT_SCENE_MAP');let o=nextOutput(s);delete o.v28ProsePlan;
 const stopped=send(s,o);valid(stopped);assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'V28_PLAN_REQUIRED');
});
test('V28ON03 unknown v28 field in self-selected plan is rejected',()=>{
 const s=until(createEditorSession(manuscript),'WHOLE_TEXT_SCENE_MAP');const o=nextOutput(s);
 o.v28ProsePlan.axes[0].field='INVENTED_CHARACTER_FACT';const stopped=send(s,o);valid(stopped);
 assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'V28_FIELD_NOT_IN_CANON');
});
test('V28ON04 plan present but audit omission is rejected',()=>{
 const s=until(createEditorSession(manuscript),'ISSUE_AND_EFFECT_AUDIT');const o=nextOutput(s);delete o.v28Review;
 const stopped=send(s,o);valid(stopped);assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'V28_REVIEW_REQUIRED');
});
test('V28ON05 implicit OFF is forbidden, user-explicit OFF is allowed',()=>{
 const off=createEditorSession({...manuscript,layerUse:'OFF'});valid(off);
 assert.equal(off.state,'HOLD_MISSING_SOURCE');assert.equal(off.reason,'LAYER_OFF_WITHOUT_EXPLICIT_AUTHORITY');
 const good=createEditorSession({...manuscript,layerUse:'OFF',offExplicit:true,offAuthority:'USER_EXPLICIT',offReason:'The author specifically requests no layer for this manuscript.'});valid(good);
 assert.equal(good.v28Policy.mode,'OFF');const s=until(good,'WHOLE_TEXT_SCENE_MAP');valid(s);
 assert.equal(s.pendingAction.payload.v28PlanRequired,false);
});
test('V28ON06 ep-layer supplied without a bound contract is not made up or ignored',()=>{
 // Covered by OPT07. Regression to verify v28 default does not suppress explicit source gate.
 const s=createEditorSession({...manuscript,sources:[{id:'layer',kind:'EP_LAYER',status:'MACHINE_BYTES_PRESENT',text:'{"activation":{}}',sha256:'invalid'}]});valid(s);
 assert.equal(s.state,'STOP_EVIDENCE');assert.equal(s.reason,'SOURCE_HASH_OR_UTF16_INVALID');
});
