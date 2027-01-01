// W9: preserve locked inline-star provenance across legal presentation reflow.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,reflow,rebindLockedSpansAfterReflow} from '../src/editorial-evidence.js';
import {request,A,until,send,finish} from './helpers.js';
const FORWARD_BEFORE='君＊\n＊\n私',FORWARD_AFTER='君\n＊\n＊私';
function lockRequest(body,starIndex){
 const r=request('OFF',body),src=r.sources.find(x=>x.kind==='USER_LOCK');
 src.text='固定引用：＊';src.sha256=sha256(src.text);
 r.lockedText=[{text:'＊',baselineAnchor:A(body,starIndex,starIndex+1),source:{sourceId:src.id,anchor:A(src.text,src.text.length-1)}}];
 return r;
}
function cycle(before,after,lockAt=null){
 let s=until(createEditorSession(lockAt==null?request('OFF',before):lockRequest(before,lockAt)),'VISUAL_REFLOW');
 assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 if(!/^STOP|^HOLD/.test(s.state))s=finish(s);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
for(const [label,before,after,index] of [
 ['F09-01a prose star becomes divider at ordinal slot',FORWARD_BEFORE,FORWARD_AFTER,1],
 ['F09-01b reverse order swap',FORWARD_AFTER,FORWARD_BEFORE,4],
]) {
 test(label+' must STOP before delivery',()=>{
  assert.equal(reflow(before,after).charactersPreserved,true);
  const s=cycle(before,after,index);
  assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
  assert.match(s.reason,/LOCK_REFLOW_STAR_ORIGIN_AMBIGUOUS/);
  assert.equal(s.artifact??null,null);assert.equal(s.delivery??null,null);
 });
 test(label+' directly refuses rebinding',()=>{
  const lock={start:index,end:index+1,text:'＊'};
  assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_STAR_ORIGIN_AMBIGUOUS/);
 });
}
test('C09-01 legal standalone ＊ addition without a starred lock reaches terminal',()=>{
 const s=cycle('鍵。\n扉。','鍵。\n＊\n扉。');
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C09-02 legal standalone ＊ movement without starred lock reaches terminal',()=>{
 const s=cycle('鍵。\n＊\n扉。\n窓。','鍵。\n扉。\n＊\n窓。');
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C09-03 unrelated divider addition while a prose ＊ is locked remains legal',()=>{
 const before='君＊は続く。\n扉。',after='君＊は続く。\n＊\n扉。';
 const s=cycle(before,after,1);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(s.lockedSpans[0].start,1);
});
test('C09-04 CRLF reflow outside locked inline ＊ remains legal',()=>{
 const before='君＊は続く。\r\n扉。',after='君＊は続く。\n\n扉。';
 const s=cycle(before,after,1);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C09-05 adding divider after same inline ＊ in same lexical gap is permitted',()=>{
 const before='君＊\n私',after='君＊\n＊\n私';
 const s=cycle(before,after,1);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C09-06 removing divider after inline ＊ in same gap is permitted',()=>{
 const s=cycle('君＊\n＊\n私','君＊\n私',1);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C09-07 fixed ordinary characters still rebind through unrelated divider move',()=>{
 const before='君＊\n＊\n私',after='君\n＊\n＊私',lock={start:0,end:1,text:'君'};
 assert.equal(rebindLockedSpansAfterReflow(before,after,[lock])[0].start,0);
});
test('C09-08 unchanged body with inline ＊ lock is always accepted',()=>{
 const before=FORWARD_BEFORE,lock={start:1,end:2,text:'＊'};
 assert.deepEqual(rebindLockedSpansAfterReflow(before,before,[lock]),[lock]);
});
test('C09-09 previous TAB injection into ＊ line is still rejected',()=>{
 const s=cycle('鍵。\n扉。','鍵。\n\t＊\t\n扉。');
 assert.equal(s.state,'STOP_UNSAFE_EDIT');assert.match(s.reason,/VISUAL_REFLOW_LEXICAL_CHANGE/);
});
