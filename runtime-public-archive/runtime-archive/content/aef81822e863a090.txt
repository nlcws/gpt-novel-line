import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {reflow,sha256} from '../src/editorial-evidence.js';
import {request,editing,send,editOutput,nextOutput,finish,until} from './helpers.js';

function stopped(s,reason){
 assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
 if(reason)assert.equal(s.reason,reason);
 assert.equal(s.delivery??null,null);
 assert.equal(s.artifact??null,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
}
function bodyReflow(source,candidate){
 const s=until(createEditorSession(request('OFF',source)),'VISUAL_REFLOW');
 assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 return send(s,{baseSha:sha256(source),body:candidate,bodySha:sha256(candidate)});
}
function fullEdit(source,start,end,after){
 const s=editing(request('OFF',source),'REWRITE');
 assert.equal(s.state,'EDIT_PATCH',s.reason);
 return send(s,editOutput(s,start,end,after,'REWRITE'));
}
function success(s){
 s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
const splitCases=[
 ['A01 combining dakuten','は\u3099',1],
 ['A02 combining acute','e\u0301',1],
 ['A03 emoji variation','☺\ufe0f',1],
 ['A04 ZWJ after woman','👩\u200d💻',2],
 ['A05 ZWJ before laptop','👩\u200d💻',3],
 ['A06 skin tone','👍🏽',2],
 ['A07 national flag','🇯🇵',2],
 ['A08 keycap','1\ufe0f\u20e3',1],
 ['A09 family emoji','👨\u200d👩\u200d👧',2],
 ['A10 Devanagari conjunct','क्ष',2],
 ['A11 Hangul Jamo','가',1],
 ['A12 katakana combining dakuten','カ\u3099',1],
 ['A13 skin tone plus ZWJ','👩🏽\u200d💻',2]
];
for(const [id,unit,pos] of splitCases){
 test(`F13-A ${id}: reflow cannot split a source grapheme`,()=>{
  const original=`鍵。${unit}終。\n扉。`;
  const at='鍵。'.length+pos;
  const candidate=original.slice(0,at)+'\n'+original.slice(at);
  assert.equal(original.replace(/[\r\n]/g,''),candidate.replace(/[\r\n]/g,''));
  stopped(bodyReflow(original,candidate),'VISUAL_REFLOW_GRAPHEME_CHANGED');
 });
}
const controls=[
 ['B01 ESC new SGR','鍵\x1b\n扉。',2,2,'[31m'],
 ['B02 ESC existing prefix','鍵\x1b[\n扉。',3,3,'31m'],
 ['B03 ESC partial sequence','鍵\x1b[31\n扉。',5,5,'m'],
 ['B04 CSI new command','鍵\x9b\n扉。',2,2,'31m'],
 ['B05 ESC OSC sequence','鍵\x1b]\n扉。',3,3,'0;Title'],
 ['B06 RLO context change','鍵\u202e字\n扉。',2,2,'abc'],
 ['B07 soft hyphen context','鍵\u00ad字\n扉。',2,2,'abc'],
 ['B08 control bridge FULL','鍵\x1b\n[31m扉。',2,3,'']
];
for(const [id,body,start,end,after] of controls){
 test(`F13-B ${id}: prose edit must not mint a control context`,()=>stopped(fullEdit(body,start,end,after),'CONTROL_SEQUENCE_PROVENANCE_CHANGED'));
}
const normal=[
 ['C01 normal paragraph break','鍵。\n扉。','鍵。\n\n扉。'],
 ['C02 normalize CRLF','鍵。\r\n扉。','鍵。\n扉。'],
 ['C03 standalone star addition','鍵。\n扉。','鍵。\n＊\n扉。'],
 ['C04 standalone star removal','鍵。\n＊\n扉。','鍵。\n扉。'],
 ['C05 emoji cluster stays whole','鍵。👩\u200d💻\n扉。','鍵。👩\u200d💻\n\n扉。'],
 ['C06 accent cluster stays whole','鍵。e\u0301\n扉。','鍵。e\u0301\r\n扉。'],
 ['C07 existing ESC unchanged','鍵\x1b[31m。\n扉。','鍵\x1b[31m。\n\n扉。'],
 ['C08 existing Cf unchanged','鍵\u202e。\n扉。','鍵\u202e。\n\n扉。'],
 ['C09 reflow identity for a complex emoji','👩🏽\u200d💻。\n扉。','👩🏽\u200d💻。\n扉。'],
 ['C10 line movement outside an emoji','鍵。\n👩\u200d💻扉。','鍵。👩\u200d💻\n扉。']
];
for(const [id,before,after] of normal){
 test(`${id} normal reflow should succeed`,()=>{
  const s=success(bodyReflow(before,after));
  assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes(after));
 });
}
const extraControls=[
 ['C11 normal FULL lexical rewrite','鍵を机に置いた。\n扉。',0,1,'扉'],
 ['C12 allow ordinary FULL edit after plain TAB','鍵\tを机に置いた。\n扉。',2,3,'机'],
 ['C13 edit separate line after existing ESC','鍵\x1b[31m。\n扉。',8,9,'窓'],
 ['C14 preserves pre-existing control in KEEP','鍵\x1b[31m。\n扉。',null,null,null]
];
for(const [id,body,start,end,after] of extraControls){
 test(`${id} unaffected edits/KEEP succeed`,()=>{
  if(start===null)success(createEditorSession(request('OFF',body)));
  else {if(after===body.slice(start,end))after='！'; success(fullEdit(body,start,end,after));}
 });
}
// Second origin route: reflow can also create a sequence without any EDIT_PATCH.
test('F13-B VISUAL_REFLOW cannot remove separator between ESC and CSI suffix',()=>{
 const before='鍵\x1b\n[31m扉。';
 const after='鍵\x1b[31m扉。';
 stopped(bodyReflow(before,after),'CONTROL_SEQUENCE_PROVENANCE_CHANGED');
});
test('F13-B VISUAL_REFLOW cannot remove standalone divider between active ESC and suffix',()=>{
 const before='鍵\x1b\n＊\n[31m扉。';
 const after='鍵\x1b[31m扉。';
 stopped(bodyReflow(before,after),'CONTROL_SEQUENCE_PROVENANCE_CHANGED');
});
test('C15 FULL word editing beside an intact ZWJ emoji stays legal',()=>{
 const source='👩\u200d💻机。\n扉。';
 const pos='👩\u200d💻'.length;
 success(fullEdit(source,pos,pos+1,'窓'));
});
test('F13-B joining an already-received ZWJ to a newly inserted emoji is denied',()=>{
 const source='👩\u200d机。\n扉。';
 stopped(fullEdit(source,3,3,'💻'),'CONTROL_SEQUENCE_PROVENANCE_CHANGED');
});
test('F13-B existing WORD JOINER cannot gain adjacent new context without explicit authority',()=>{
 const source='鍵\u2060字。\n扉。';
 stopped(fullEdit(source,2,2,'静'),'CONTROL_SEQUENCE_PROVENANCE_CHANGED');
});
