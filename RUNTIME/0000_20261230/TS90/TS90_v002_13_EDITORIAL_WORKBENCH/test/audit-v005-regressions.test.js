import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,baselineLockedSpans,advanceLockedSpans,rebindLockedSpansAfterReflow,reflow,safeDeliveryLabel} from '../src/editorial-evidence.js';
import {request,send,editing,editOutput,finish,until,nextOutput,A} from './helpers.js';
function fixture(body,phrase,explicit=false){
 const r=request('OFF',body),src=r.sources.find(x=>x.kind==='USER_LOCK');
 src.text='固定引用：'+phrase;src.sha256=sha256(src.text);
 const start=src.text.indexOf(phrase);
 const lock={text:phrase,source:{sourceId:src.id,anchor:A(src.text,start,start+phrase.length)}};
 if(explicit){const p=body.indexOf(phrase);lock.baselineAnchor=A(body,p,p+phrase.length);}
 r.lockedText=[lock];return r;
}
function insert(before,pos,newText){return {after:before.slice(0,pos)+newText+before.slice(pos),edits:[{source_anchor:A(before,pos,pos),after:newText}]};}
function fullCycle(r,start,end,newText){
 let s=editing(r,'REWRITE');assert.equal(s.state,'EDIT_PATCH',s.reason);
 s=send(s,editOutput(s,start,end,newText,'REWRITE'));
 const editState=s.state,editReason=s.reason;
 for(let n=0;n<25&&s.pendingAction;n++)s=send(s,nextOutput(s));
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return {editState,editReason,terminal:s.state,reason:s.reason,delivery:s.delivery};
}
test('W5-01 implicit lock protects ALL overlapping original starts',()=>{
 const r=fixture('鍵を置いた。\nあいあいあ。\n扉を開けた。','あいあ');
 const p=r.body.indexOf('あいあ'),spans=baselineLockedSpans(r);
 assert.deepEqual(spans.map(x=>x.start),[p,p+2]);
 const out=fullCycle(r,p+4,p+5,'え');
 assert.equal(out.editState,'STOP_UNSAFE_EDIT');assert.match(out.editReason,/LOCKED_TEXT_ORIGIN_CHANGED/);
 assert.equal(out.delivery??null,null);
});
test('W5-01 direct write to first overlap is also denied',()=>{
 const r=fixture('あいあいあ','あいあ');
 const output=r.body.slice(0,1)+'え'+r.body.slice(2);
 assert.throws(()=>advanceLockedSpans(r.body,output,[{source_anchor:A(r.body,1,2),after:'え'}],baselineLockedSpans(r)),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W5-01 non-overlapping repeated occurrences stay protected',()=>{
 const r=fixture('あいあ／あいあ','あいあ');const spans=baselineLockedSpans(r);
 assert.equal(spans.length,2);
 const pos=r.body.lastIndexOf('あ');
 const out=r.body.slice(0,pos)+'え'+r.body.slice(pos+1);
 assert.throws(()=>advanceLockedSpans(r.body,out,[{source_anchor:A(r.body,pos,pos+1),after:'え'}],spans),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W5-01 ordinary addition AFTER overlapping group is allowed',()=>{
 const r=fixture('あいあいあ。','あいあ'),p=r.body.indexOf('。'),change=insert(r.body,p,'猫');
 const moved=advanceLockedSpans(r.body,change.after,change.edits,baselineLockedSpans(r));
 assert.equal(moved.length,2);assert.equal(change.after.slice(moved[1].start,moved[1].end),'あいあ');
});
test('W5-02 dakuten cannot be appended outside a protected は',()=>{
 const r=fixture('鍵を置いた。\nは\n扉を開けた。','は',true),p=r.body.indexOf('\nは\n')+2;
 const out=fullCycle(r,p,p,'\u3099');assert.equal(out.editState,'STOP_UNSAFE_EDIT');
 assert.match(out.editReason,/LOCK_GRAPHEME_BOUNDARY_CHANGED/);assert.equal(out.delivery??null,null);
});
test('W5-02 emoji variation selector outside lock is rejected',()=>{
 const r=fixture('鍵を置いた。\n☺\n扉を開けた。','☺',true),p=r.body.indexOf('☺')+1;
 const out=fullCycle(r,p,p,'\ufe0f');assert.equal(out.editState,'STOP_UNSAFE_EDIT');
 assert.match(out.editReason,/LOCK_GRAPHEME_BOUNDARY_CHANGED/);
});
test('W5-02 ZWJ emoji sequence cannot be assembled onto a locked emoji',()=>{
 const r=fixture('👩。','👩',true);const p=r.body.indexOf('👩')+'👩'.length,change=insert(r.body,p,'\u200d💻');
 assert.throws(()=>advanceLockedSpans(r.body,change.after,change.edits,baselineLockedSpans(r)),/LOCK_GRAPHEME_BOUNDARY_CHANGED/);
});
test('W5-02 ordinary independent character at either boundary is allowed',()=>{
 const r=fixture('鍵を置いた。\nは\n扉を開けた。','は',true),lock=baselineLockedSpans(r)[0];
 for(const [p,chunk] of [[lock.start,'猫'],[lock.end,'犬'],[lock.end,'☆']]){
  const change=insert(r.body,p,chunk),moved=advanceLockedSpans(r.body,change.after,change.edits,[lock]);
  assert.equal(change.after.slice(moved[0].start,moved[0].end),'は');
 }
});
test('W5-02 protected base + normal punctuation still passes whole cycle',()=>{
 const r=fixture('鍵を置いた。\nは\n扉を開けた。','は',true),p=r.body.indexOf('\nは\n')+2;
 const out=fullCycle(r,p,p,'☆');assert.equal(out.editState,'POST_EDIT_RECHECK',out.editReason);
 assert.equal(out.terminal,'SUCCESS_RUNTIME',out.reason);
});
test('W5-02 line break reflow cannot merge a combining mark into locked grapheme',()=>{
 const before='は\n\u3099',after='は\u3099',span={start:0,end:1,text:'は'};
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[span]),/LOCK_GRAPHEME_BOUNDARY_CHANGED/);
});
test('W5-02 unchanged multiline lock still passes VISUAL_REFLOW',()=>{
 const r=fixture('鍵を置いた。\r\n「また明日」\r\n扉を開けた。','鍵を置いた。\r\n「また明日」');
 assert.equal(finish(createEditorSession(r)).state,'SUCCESS_RUNTIME');
});
test('W5-02 explicit lock inside a grapheme is rejected at reception',()=>{
 const r=fixture('は\u3099。','は',true),out=createEditorSession(r);
 assert.equal(out.state,'STOP_UNSAFE_EDIT');assert.match(out.reason,/LOCK_GRAPHEME_BOUNDARY_CHANGED/);
});
test('W5-03 invisible Cf format characters rejected for delivery labels',()=>{
 for(const cp of [0x00ad,0x200b,0x200c,0x200d,0x2060,0x202e,0xfeff]){
  const s='題'+String.fromCodePoint(cp)+'名';assert.equal(safeDeliveryLabel(s),false,'U+'+cp.toString(16));
  const r=request();r.fixedTitle=s;const session=createEditorSession(r);
  assert.equal(session.state,'STOP_UNSAFE_EDIT',s);assert.match(session.reason,/UNSAFE_DELIVERY_LABEL/);
 }
});
test('W5-03 disallowed Cf candidate titles rejected at title decision',()=>{
 for(const cp of [0x200b,0x2060,0x00ad]) {
  const s=until(createEditorSession(request()),'TITLE_DECISION');
  assert.equal(s.state,'TITLE_DECISION');
  const out=nextOutput(s);
  out.candidates.push({title:'試'+String.fromCodePoint(cp)+'験',reason:'invisible control',newFact:false,actual:A(s.pendingAction.payload.body)});
  const rejected=send(s,out);
  assert.match(rejected.state,/^(STOP|HOLD)/);
  assert.match(rejected.reason,/TITLE_CANDIDATE_INVALID/);
 }
});
test('W5-03 ordinary Japanese, Latin, emoji and accent remain valid labels',()=>{
 for(const name of ['門でいて','かぼちゃの日','À propos','日本語 🍂','は\u3099']){
  assert.equal(safeDeliveryLabel(name),true);
 }
});
