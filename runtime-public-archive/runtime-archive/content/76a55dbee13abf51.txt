import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,resumeEditorSession} from '../src/runtime-engine.js';
import {request,editing,send,editOutput,nextOutput,finish,until} from './helpers.js';
import {clone} from '../src/editorial-evidence.js';

const make=(intent,id)=>{
 const r=request('OFF');
 if(intent==='LIGHT_PROOFREAD'){
  r.intent=intent;
  r.allowedRanges=[{start:0,end:1}];
 }
 let s=editing(r,'REWRITE');
 assert.equal(s.state,'EDIT_PATCH',s.reason);
 const o=editOutput(s,0,1,'錠','REWRITE');
 o.edits[0].edit_id=id;
 return send(s,o);
};
function validStop(s){
 assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
 assert.equal(s.reason,'EDIT_ID_RESERVED_PROTO_KEY');
 assert.equal(s.pendingAction,null);
 assert.equal(s.artifact,null);
 assert.equal(s.delivery??null,null);
 assert.ok(typeof s.snapshotSha==='string'&&s.snapshotSha.length===64);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 assert.equal(validateEditorSession(JSON.parse(JSON.stringify(s))).decision,'SESSION_VALID');
 assert.equal(validateEditorSession(clone(s)).decision,'SESSION_VALID');
 assert.equal(s.events.at(-1).result.output.edits[0].edit_id,'__proto__');
 assert.equal(Object.getPrototypeOf(s.editFootprints),Object.prototype);
}
for(const route of ['FINAL_EDIT','LIGHT_PROOFREAD']){
 test(`F14 ${route} __proto__ must yield sealed replayable STOP`,()=>validStop(make(route,'__proto__')));
}
for(const id of ['constructor','toString','__defineGetter__','prototype','E1','5.000000']) {
 for(const intent of ['FINAL_EDIT','LIGHT_PROOFREAD']){
  test(`C14 ${intent} ordinary edit ID ${id} keeps a valid session`,()=>{
   let s=make(intent,id);
   assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
   assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
   assert.equal(s.pendingEditFootprints[id].start,0);
   assert.ok(Object.hasOwn(s.pendingEditFootprints,id));
   s=send(s,nextOutput(s));s=finish(s);
   assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
   assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
  });
 }
}
test('C14 hash tampering remains SESSION_INVALID, not forged STOP',()=>{
 const s=make('FINAL_EDIT','__proto__');
 const tampered=JSON.parse(JSON.stringify(s));
 tampered.reason='FAKE';
 assert.equal(validateEditorSession(tampered).decision,'SESSION_INVALID');
});
test('C14 safe ID session roundtrips through JSON without inherited dynamic properties',()=>{
 const s=make('FINAL_EDIT','toString');
 const copied=JSON.parse(JSON.stringify(s));
 assert.equal(validateEditorSession(copied).decision,'SESSION_VALID');
 assert.equal(Object.hasOwn(copied.pendingEditFootprints,'toString'),true);
});
test('C14 __proto__ cannot contaminate Object.prototype',()=>{
 validStop(make('FINAL_EDIT','__proto__'));
 assert.equal(Object.hasOwn(Object.prototype,'start'),false);
 assert.equal(Object.hasOwn(Object.prototype,'end'),false);
});
