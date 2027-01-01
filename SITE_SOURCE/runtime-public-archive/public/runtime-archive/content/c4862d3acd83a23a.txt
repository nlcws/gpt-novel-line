import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,resumeEditorSession,SESSION_SCHEMA,ACTION_SCHEMA} from '../src/runtime-engine.js';
import {RUNTIME_VERSION,PACKAGE_VERSION,VERSION,V28_SHA} from '../src/program.js';
import {sha256,localV28,digest} from '../src/editorial-evidence.js';

for(const r of [
 {intent:'INVALID',body:'文章',episodeId:'EP001'},
 {intent:'__proto__',body:'文章',episodeId:'EP001'},
 {intent:'FINAL_EDIT',command:42,body:'文章',episodeId:'EP001',sourcePolicy:'STRICT_PACK'} // strict legacy intake still holds
]) {
 test('V2 input rejection is replayably sealed: '+r.intent,()=>{
  const s=createEditorSession(r);
  assert.ok(['STOP_EVIDENCE','HOLD_MISSING_SOURCE','WAIT_FOR_RECEIVABLE_TEXT'].includes(s.state),s.state);
  assert.equal(typeof s.snapshotSha,'string');
  assert.equal(s.snapshotSha.length,64);
  assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
  assert.equal(validateEditorSession(JSON.parse(JSON.stringify(s))).decision,'SESSION_VALID');
 });
}
test('V2 explicit unknown intent yields STOP_EVIDENCE / UNKNOWN_INTENT',()=>{
 const s=createEditorSession({intent:'UNKNOWN',episodeId:'E',body:'本文'});
 assert.equal(s.state,'STOP_EVIDENCE');assert.equal(s.reason,'UNKNOWN_INTENT');
 assert.equal(s.pendingAction,null);assert.equal(s.artifact,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('V2 legacy incompatible identity is not silently migrated',()=>{
 const s=createEditorSession({intent:'BOOT'});
 assert.equal(RUNTIME_VERSION,'ts90-v002.13-editorial-workbench');
 assert.equal(PACKAGE_VERSION,'TS90_v002_13_EDITORIAL_WORKBENCH');
 assert.equal(VERSION,'2.13.0');
 assert.equal(SESSION_SCHEMA,'TS90_CONVERGED_SESSION_v001');
 assert.equal(ACTION_SCHEMA,'TS90_CONVERGED_HOST_ACTION_v001');
 assert.equal(s.runtimeVersion,RUNTIME_VERSION);
 const forged=JSON.parse(JSON.stringify(s));forged.runtimeVersion='ts90-v001.46-converged-final-editor';
 assert.equal(validateEditorSession(forged).decision,'SESSION_INVALID');
 // Also test a correctly re-hashed foreign identity, not just a stale checksum.
 const foreign=JSON.parse(JSON.stringify(s));
 foreign.runtimeVersion='ts90-v001.46-converged-final-editor';
 foreign.packageVersion='TS90_v001_46_CONVERGED_FINAL_EDITOR_CANDIDATE';
 delete foreign.snapshotSha;foreign.snapshotSha=digest(foreign);
 assert.equal(validateEditorSession(foreign).decision,'SESSION_INVALID');
});
test('V2 invalid transport data is denied instead of masquerading as SESSION_VALID',()=>{
 for(const v of [null,[],{intent:'BOOT',broken:()=>1}]) {
   const s=createEditorSession(v);
   assert.notEqual(validateEditorSession(s).decision,'SESSION_VALID');
 }
});
test('V2 ZERO_START and missing text remain replayable without writing fiction',()=>{
 for(const r of [{intent:'BOOT'},{intent:'FINAL_EDIT',episodeId:'E',body:''},{command:'起動'}]) {
  const s=createEditorSession(r);
  assert.equal(s.state,'WAIT_FOR_RECEIVABLE_TEXT');
  assert.equal(s.delivery??null,null);
  assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 }
});
test('V2 v28 semantic layer source remains byte-constant',()=>{
 assert.equal(sha256(localV28()),V28_SHA);
});
test('V2 STOP session cannot be coerced to SUCCESS without breaking SHA',()=>{
 const s=createEditorSession({intent:'BOGUS'});
 assert.equal(s.state,'STOP_EVIDENCE');
 const altered=JSON.parse(JSON.stringify(s));altered.state='SUCCESS_RUNTIME';
 assert.equal(validateEditorSession(altered).decision,'SESSION_INVALID');
});
