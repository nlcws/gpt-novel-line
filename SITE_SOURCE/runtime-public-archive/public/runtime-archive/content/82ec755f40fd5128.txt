import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,resumeEditorSession} from '../src/runtime-engine.js';
import {request,until,send,nextOutput} from './helpers.js';
import {digest} from '../src/editorial-evidence.js';
const fresh = () => {const r=request();delete r.secondPassPolicy;delete r.possibilityPolicy;return r;};
test('C0 new full-editor session cannot silently skip the second-pass possibility map',()=>{
 const r=fresh(),s=createEditorSession(r);
 assert.equal(s.state,'SOURCE_PRECHECK');assert.equal(s.secondPass.enabled,true);assert.equal(s.possibility.enabled,true);
 assert.deepEqual(s.pendingAction.payload.effectiveEditorialPolicies,
  {literaryAutonomyPolicy:'REQUIRED',maximumValueResponsibilityPolicy:'REQUIRED',secondPassPolicy:'ADAPTIVE',possibilityPolicy:'DIVERSE',selection:'DEFAULT_FOR_ROUTE'});
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 const reached=until(s,'SECOND_PASS_POSSIBILITY_MAP');
 assert.equal(reached.state,'SECOND_PASS_POSSIBILITY_MAP',reached.reason);
 assert.equal(reached.confirmed.sha256,reached.baseline.sha256);
 assert.equal(reached.pendingAction.payload.firstPassBodySha,reached.confirmed.sha256);
 assert.equal(validateEditorSession(JSON.parse(JSON.stringify(reached))).decision,'SESSION_VALID');
});
test('C1 standalone manuscript defaults to first and second pass without a pack',()=>{
 const s=createEditorSession({intent:'FINAL_EDIT',episodeId:'NEW_TEXT',body:'右へ曲がって　二つ目の棚。\n\n紙がある。'});
 assert.equal(s.state,'SOURCE_PRECHECK');assert.equal(s.sourceScope,'MANUSCRIPT_ONLY');
 assert.equal(s.v28Policy.mode,'ON');assert.equal(s.possibility.enabled,true);assert.equal(s.secondPass.enabled,true);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('C2 explicit OFF is honored only when deliberately supplied, and cannot be inferred from absent args',()=>{
 const r=fresh();r.secondPassPolicy='OFF';
 const s=until(createEditorSession(r),'TITLE_DECISION');
 assert.equal(s.state,'TITLE_DECISION');assert.equal(s.secondPass.enabled,false);assert.equal(s.possibility.enabled,false);
 assert.equal(s.effectiveEditorialPolicies.selection,'REQUEST_OVERRIDE');
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('C3 explicit ADAPTIVE enables DIVERSE even if possibility was omitted',()=>{
 const r=fresh();r.secondPassPolicy='ADAPTIVE';
 const s=createEditorSession(r);assert.equal(s.secondPass.enabled,true);assert.equal(s.possibility.enabled,true);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('C4 conflicting explicit switches stop replayably',()=>{
 const r=fresh();r.secondPassPolicy='OFF';r.possibilityPolicy='DIVERSE';
 const s=createEditorSession(r);
 assert.equal(s.state,'STOP_EVIDENCE');assert.equal(s.reason,'POSSIBILITY_REQUIRES_ADAPTIVE_FINAL_EDIT');
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('C5 other routes do not silently enable editorial passes',()=>{
 for(const intent of ['BOOT','CONSULT','DIAGNOSE_ONLY','LIGHT_PROOFREAD']){
  const s=createEditorSession({intent,episodeId:'E1',body:'本文',command:'相談'});
  assert.notEqual(s.secondPass?.enabled,true, intent);
  assert.notEqual(s.possibility?.enabled,true, intent);
  assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 }
});
test('C6 a forged final title response cannot bypass map',()=>{
 const s=until(createEditorSession(fresh()),'SECOND_PASS_POSSIBILITY_MAP');
 const o={schema:'TS90_CONVERGED_HOST_ACTION_v001',runtimeVersion:s.runtimeVersion,
  sessionId:s.sessionId,episodeId:s.request.episodeId,actionId:s.pendingAction.actionId,
  actionType:'TITLE_DECISION',inputSha:s.pendingAction.inputSha,
  output:{bodySha:s.confirmed.sha256,selectedTitle:'偽タイトル',reason:'バイパス',candidates:[]}};
 o.outputSha=digest(o.output);
 const stopped=resumeEditorSession(s,o);
 assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'HOST_actionType_MISMATCH');
 assert.equal(validateEditorSession(stopped).decision,'SESSION_VALID');
});
