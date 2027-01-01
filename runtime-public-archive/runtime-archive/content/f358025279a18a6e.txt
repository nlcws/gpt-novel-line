import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession, validateEditorSession} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,editing,send,editOutput,nextOutput,finish,until} from './helpers.js';

const base='鍵を机に置いた。\n扉。';
function fullPatch(after,body=base,start=0,end=0){
 let s=editing(request('OFF',body),'REWRITE');
 assert.equal(s.state,'EDIT_PATCH',s.reason);
 return send(s,editOutput(s,start,end,after,'REWRITE'));
}
function stopped(s,code='FULL_EDIT_CONTROL_CHAR_DENIED'){
 assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
 assert.equal(s.reason,code);
 assert.equal(s.artifact,null);assert.equal(s.delivery,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
}
function successful(s){
 assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
 s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
const variants=[
 ['F12-01','\u001b[31m'], ['F12-02','\u001b[2J'],
 ['F12-03','\u000b'],['F12-04','\u000c'],['F12-05','\u0085'],
 ['F12-06','\u009b'],['F12-07','\u0008'],['F12-08','\u007f'],
 ['F12-09','\u202e'],['F12-10','\u2066'],['F12-11','\u00ad'],
 ['F12-12','\u200b']
];
for(const [id,control] of variants){
 test(`${id} FULL_EDIT newly created format/control must STOP without delivery`,()=>stopped(fullPatch(control)));
}
test('C12-01 reject a full replacement that splices a control into normal prose',()=>stopped(fullPatch('扉\u001b[31m',base,0,1)));
test('C12-02 reject a full edit touching existing ESC rather than moving it',()=>stopped(fullPatch('鍵\u001bを',`鍵\u001bを机に置いた。\n扉。`,0,2)));
test('C12-03 reject deletion of pre-existing ESC from an edited span',()=>stopped(fullPatch('鍵',`鍵\u001bを机に置いた。\n扉。`,0,2)));
test('C12-04 reject U+2028 inserted in ordinary FULL EDIT_PATCH',()=>stopped(fullPatch('\u2028')));
test('C12-05 reject U+2029 inserted in ordinary FULL EDIT_PATCH',()=>stopped(fullPatch('\u2029')));
test('C12-06 ordinary FULL lexical rewrite still succeeds',()=>{
 const s=successful(fullPatch('扉',base,0,1));
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes('扉を机に置いた。'));
});
test('C12-07 ordinary FULL punctuation insertion still succeeds',()=>successful(fullPatch('。')));
test('C12-08 controls in original prose survive an untouched KEEP route',()=>{
 const source=`鍵\u001b[31mを机に置いた。\n扉。`;
 const s=finish(createEditorSession(request('OFF',source)));
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes(source));
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('C12-09 pre-existing tab remains while FULL edits only adjacent text',()=>{
 const s=successful(fullPatch('机',`鍵\tを机に置いた。\n扉。`,2,3));
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes('鍵\t机机に置いた。'));
});
test('C12-10 FULL no-op PATCH is STOP_EVIDENCE, KEEP preserves received text',()=>{
 const s=fullPatch('鍵',base,0,1);
 assert.equal(s.state,'STOP_EVIDENCE');
 assert.equal(s.reason,'PATCH_BEFORE_AFTER_INVALID');
 assert.equal(s.delivery,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 const kept=finish(createEditorSession(request('OFF',base)));
 assert.equal(kept.state,'SUCCESS_RUNTIME');
 assert.ok(kept.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes(base));
});
test('C12-11 LIGHT control/newline refusal remains in force',()=>{
 for(const control of ['\u001b','\u202e','\n']) {
  const r=request('OFF','はた');r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:1,end:2}];
  let s=editing(r,'REWRITE');s=send(s,editOutput(s,1,1,control,'REWRITE'));
  assert.equal(s.state,'STOP_UNSAFE_EDIT');assert.equal(s.delivery,null);
 }
});
test('C12-12 VISUAL_REFLOW retains paragraph layout authority',()=>{
 let s=until(createEditorSession(request('OFF',base)),'VISUAL_REFLOW');
 assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 const after=base.replace('\n','\n\n');
 s=send(s,{baseSha:sha256(base),body:after,bodySha:sha256(after)});
 s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes(after));
});
test('C12-13 received Cf remains byte-preserved through an unchanged FULL route',()=>{
 const source='鍵\u00adを机に置いた。\n扉。';
 const s=finish(createEditorSession(request('OFF',source)));
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes(source));
});
