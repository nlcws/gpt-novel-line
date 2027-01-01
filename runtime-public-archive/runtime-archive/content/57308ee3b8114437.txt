import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,baselineLockedSpans,advanceLockedSpans,rebindLockedSpansAfterReflow,reflow,safeDeliveryLabel} from '../src/editorial-evidence.js';
import {request,until,send,editing,editOutput,finish,nextOutput,A} from './helpers.js';
const defaultBody='鍵を机に置いた。\n「また明日」\n扉は開いたままだった。';
function lockRequest(text,body=defaultBody){
 const r=request('OFF',body),src=r.sources.find(x=>x.kind==='USER_LOCK');
 src.text='固定引用：'+text;src.sha256=sha256(src.text);
 const start=src.text.indexOf(text);
 r.lockedText=[{text,source:{sourceId:src.id,anchor:A(src.text,start,start+text.length)}}];
 return r;
}
function rejected(s){assert.match(s.state,/^(STOP|HOLD)/);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');assert.equal(s.delivery??null,null);}

test('W4-01 multilines: identity VISUAL_REFLOW must reach terminal',()=>{
 const r=lockRequest('鍵を机に置いた。\n「また明日」');
 const s=finish(createEditorSession(r));
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);assert.equal(s.delivery?.files['TMP_TS90_FINAL_BODY.txt'].includes('「また明日」'),true);
});
test('W4-02 C1 and bidi metadata controls denied at intake',()=>{
 for(const cp of [0x85,0x9b,0x061c,0x200e,0x200f,0x202a,0x202b,0x202c,0x202d,0x202e,0x2066,0x2067,0x2068,0x2069,0x206a,0x206f,0xfeff]){
  for(const label of ['fixedTitle','workTitle','partLabel','episodeId']){
   const r=request();r[label]='題'+String.fromCodePoint(cp)+'見出し';const s=createEditorSession(r);
   rejected(s);assert.match(s.reason,/UNSAFE_DELIVERY_LABEL/,`U+${cp.toString(16)} / ${label}`);
  }
 }
});
test('W4-02 unsafe candidate title denied even if fixed title was normal',()=>{
 let s=until(createEditorSession(request()),'TITLE_DECISION');assert.equal(s.state,'TITLE_DECISION');
 const o=nextOutput(s);o.candidates.push({title:'題\u202e文字',reason:'malformed',newFact:false,actual:A(s.pendingAction.payload.body)});
 const denied=send(s,o);rejected(denied);assert.match(denied.reason,/TITLE_CANDIDATE_INVALID/);
});
test('W4-02 positive Japanese titles / ordinary Latin survive',()=>{
 for(const title of ['かぼちゃの日','門でいて','THE GATE 2: 改稿版']){
  const r=request();r.fixedTitle=title;
  assert.equal(safeDeliveryLabel(title),true);
  const s=finish(createEditorSession(r));assert.equal(s.state,'SUCCESS_RUNTIME',title+':'+s.reason);
 }
});
test('W4-03 added same string outside original lock is allowed, provenance preserved',()=>{
 const r=lockRequest('「また明日」');let s=editing(r,'REWRITE');assert.equal(s.state,'EDIT_PATCH');
 const o=editOutput(s,0,1,'「また明日」','REWRITE');const initial=baselineLockedSpans(r)[0];
 const adv=advanceLockedSpans(r.body,o.body,o.edits,[initial]);
 assert.equal(o.body.slice(adv[0].start,adv[0].end),initial.text);
 s=send(s,o);assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
});
test('W4-03 original locked text cannot be removed and compensated elsewhere',()=>{
 const r=lockRequest('「また明日」');const orig=baselineLockedSpans(r),idx=r.body.indexOf('「また明日」');
 const after=r.body.replace('「また明日」','「また夜に」')+'\n「また明日」';
 assert.throws(()=>advanceLockedSpans(r.body,after,[{source_anchor:A(r.body,idx,idx+6),after:'「また夜に」'},{source_anchor:A(r.body,r.body.length,r.body.length),after:'\n「また明日」'}],orig),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W4-01 positive: add a break before a multiline lock, not inside',()=>{
 const before=defaultBody,phrase='鍵を机に置いた。\n「また明日」';
 const lock={start:0,end:phrase.length,text:phrase};
 const after='\n'+before;
 reflow(before,after);
 const moved=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(moved[0].start,1);assert.equal(after.slice(moved[0].start,moved[0].end),phrase);
});
test('W4-01 negative: inserted line break within protected phrase still rejected',()=>{
 const before=defaultBody,phrase='鍵を机に置いた。\n「また明日」';
 const lock={start:0,end:phrase.length,text:phrase};
 const pos=before.indexOf('また明日')+2,after=before.slice(0,pos)+'\n'+before.slice(pos);
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_CHANGED/);
});
test('W4-01 CRLF identity reflow with multiline lock succeeds',()=>{
 const body=defaultBody.replaceAll('\n','\r\n');const phrase='鍵を机に置いた。\r\n「また明日」';
 const s=finish(createEditorSession(lockRequest(phrase,body)));
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('W4-01 CRLF to LF outside single-line lock is permitted',()=>{
 const before=defaultBody.replaceAll('\n','\r\n'),after=defaultBody;
 const start=before.indexOf('「また明日」'),lock={start,end:start+'「また明日」'.length,text:'「また明日」'};
 reflow(before,after);const moved=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(after.slice(moved[0].start,moved[0].end),lock.text);
});
test('W4-01 CRLF to LF INSIDE multiline lock denied unless explicit unlock',()=>{
 const before=defaultBody.replaceAll('\n','\r\n'),after=defaultBody;
 const phrase='鍵を机に置いた。\r\n「また明日」',lock={start:0,end:phrase.length,text:phrase};
 reflow(before,after);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_CHANGED/);
});
test('W4-01 paragraph-divider outside lock may move but lock remains intact',()=>{
 const before=defaultBody,after=before.replace('\n「また明日」','\n＊\n「また明日」');
 const start=before.indexOf('「また明日」'),lock={start,end:start+6,text:'「また明日」'};
 reflow(before,after);const moved=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(after.slice(moved[0].start,moved[0].end),lock.text);
});
test('W4-01 newline-only lock identity accepted, transformed ambiguous lock denied',()=>{
 const before=defaultBody,ix=before.indexOf('\n'),lock={start:ix,end:ix+1,text:'\n'};
 assert.deepEqual(rebindLockedSpansAfterReflow(before,before,[lock]),[lock]);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,'\n'+before,[lock]),/LOCK_REFLOW_UNTRACKABLE/);
});
