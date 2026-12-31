import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,rebindLockedSpansAfterReflow,reflow} from '../src/editorial-evidence.js';
import {request,send,nextOutput,until,finish,A} from './helpers.js';

const BODY='冒頭。\n「また明日」\n扉。\n結び。\n';
function lockedRequest(phrase,body=BODY) {
 const r=request('OFF',body),src=r.sources.find(x=>x.kind==='USER_LOCK');
 src.text='固定引用：'+phrase;src.sha256=sha256(src.text);
 const start=src.text.indexOf(phrase);
 assert.notEqual(start,-1,'fixture phrase must exist in source');
 assert.notEqual(body.indexOf(phrase),-1,'fixture phrase must exist in body');
 r.lockedText=[{text:phrase,source:{sourceId:src.id,anchor:A(src.text,start,start+phrase.length)}}];
 return r;
}
function fullCycleReflow(phrase) {
 let s=until(createEditorSession(lockedRequest(phrase)),'VISUAL_REFLOW');
 assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 const before=s.pendingAction.payload.body;
 const after=before.replace('\n結び。\n','\n\n結び。\n');
 assert.notEqual(after,before);
 reflow(before,after);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND',s.reason);
 assert.equal(s.lockedSpans.length,1);
 assert.equal(after.slice(s.lockedSpans[0].start,s.lockedSpans[0].end),phrase);
 s=send(s,nextOutput(s));
 assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY',s.reason);
 s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 assert.ok(s.delivery);
 return s;
}

test('W6-01a full cycle permits unrelated reflow when fixed span ends with LF',()=>{
 fullCycleReflow('「また明日」\n');
});
test('W6-01b full cycle permits unrelated reflow when fixed span starts with LF',()=>{
 fullCycleReflow('\n「また明日」');
});
test('W6-01c full cycle permits unrelated reflow when fixed span has LF at both edges',()=>{
 fullCycleReflow('\n「また明日」\n');
});
test('W6-02 leading LF inside fixed span cannot be silently converted to CRLF',()=>{
 const phrase='\n「また明日」',before=BODY,lock={start:before.indexOf(phrase),end:before.indexOf(phrase)+phrase.length,text:phrase};
 const after=before.replace(phrase,'\r\n「また明日」');
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_BOUNDARY_UNTRACKABLE/);
});
test('W6-03 trailing LF inside fixed span cannot be silently converted to CRLF',()=>{
 const phrase='「また明日」\n',before=BODY,lock={start:before.indexOf(phrase),end:before.indexOf(phrase)+phrase.length,text:phrase};
 const after=before.replace(phrase,'「また明日」\r\n');
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_(?:CHANGED|BOUNDARY_UNTRACKABLE)/);
});
test('W6-04 fixed leading and trailing breaks remain byte-identical while outside reflow changes',()=>{
 const phrase='\n「また明日」\n',before=BODY,ix=before.indexOf(phrase),lock={start:ix,end:ix+phrase.length,text:phrase};
 const after=before.replace('\n結び。\n','\n\n結び。\n');
 reflow(before,after);
 const [moved]=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(after.slice(moved.start,moved.end),phrase);
 assert.equal(moved.text,phrase);
});
test('W6-05 mid-span newline is retained and unrelated paragraph reflow is accepted',()=>{
 const phrase='冒頭。\n「また明日」',before=BODY,ix=before.indexOf(phrase),lock={start:ix,end:ix+phrase.length,text:phrase};
 const after=before.replace('\n結び。\n','\n\n結び。\n');
 reflow(before,after);
 const [moved]=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(after.slice(moved.start,moved.end),phrase);
});
test('W6-06 fixed internal newline mutation is still rejected',()=>{
 const phrase='冒頭。\n「また明日」',before=BODY,ix=before.indexOf(phrase),lock={start:ix,end:ix+phrase.length,text:phrase};
 const after=before.replace(phrase,'冒頭。\n\n「また明日」');
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_CHANGED/);
});
test('W6-07 identity reflow still accepts a newline-only lock; shifted ambiguity remains fail-closed',()=>{
 const before=BODY,ix=before.indexOf('\n'),lock={start:ix,end:ix+1,text:'\n'};
 assert.deepEqual(rebindLockedSpansAfterReflow(before,before,[lock]),[lock]);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,'\n'+before,[lock]),/LOCK_REFLOW_UNTRACKABLE/);
});
