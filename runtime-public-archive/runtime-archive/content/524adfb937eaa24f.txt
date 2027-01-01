import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {request,editing,send,editOutput,nextOutput,finish,until} from './helpers.js';
import {sha256} from '../src/editorial-evidence.js';

const light=(body,ranges)=>{const r=request('OFF',body);r.intent='LIGHT_PROOFREAD';r.allowedRanges=ranges;return r;};
function apply(body,ranges,start,end,replacement){
 let s=editing(light(body,ranges),'REWRITE');
 assert.equal(s.state,'EDIT_PATCH',s.reason);
 return send(s,editOutput(s,start,end,replacement,'REWRITE'));
}
function stopped(s,reason=/LIGHT_EDIT_CONTROL_CHAR_DENIED/){
 assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
 assert.match(s.reason,reason);assert.equal(s.delivery,null);assert.equal(s.artifact,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
}
function success(s){
 assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
 s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
const attacks=[
 ['F11-01a','\u000b'],['F11-01b','\u000c'],['F11-01c','\u0085'],
 ['F11-01d','\u001b'],['F11-01e','\u009b'],['F11-01f','\u0009'],
 ['F11-01g','\u0008'],['F11-01h','\u001e'],['F11-01i','\u001d'],
 ['F11-01j','\u007f']
];
for(const [id,symbol] of attacks) test(`${id} STOP C0/C1 new insertion before delivery`,()=>{
 stopped(apply('はた',[{start:1,end:2}],1,1,symbol));
});
test('F11-01k deny ESC [31m sequence under island length allowance',()=>{
 const body='は'+'あ'.repeat(20)+'た';
 stopped(apply(body,[{start:1,end:21}],1,1,'\u001b[31m'));
});
// The same test must reject REWRITE, not only zero-width insertion.
test('B11-01 deny a control substituted for a permitted character',()=>{
 stopped(apply('はた',[{start:1,end:2}],1,2,'\u000c'));
});
test('B11-02 deny C0/C1 inside longer replacement',()=>{
 stopped(apply('はた',[{start:1,end:2}],1,2,'、\u0085だ'));
});
test('B11-03 deny removing a pre-existing control via REWRITE',()=>{
 stopped(apply('は\tた',[{start:1,end:2}],1,2,''));
});
test('B11-04 deny moving an original C0 control during a rewrite',()=>{
 stopped(apply('は\tた',[{start:0,end:3}],0,3,'はた\t'));
});
test('B11-05 deny cloning an existing control in changed replacement',()=>{
 stopped(apply('は\tた',[{start:0,end:3}],0,3,'は\t\tた'));
});
test('B11-06 original control outside edited span is preserved unchanged',()=>{
 const s=success(apply('は\tた',[{start:2,end:3}],2,3,'だ'));
 assert.ok(s.delivery.files['TMP_TS90_FINAL_BODY.txt'].includes('は\tだ'));
});
test('B11-07 identical EDIT_PATCH is not an edit: use KEEP to preserve original controls',()=>{
 const s=apply('は\tた',[{start:1,end:2}],1,2,'\t');
 assert.equal(s.state,'STOP_EVIDENCE');
 assert.equal(s.reason,'PATCH_BEFORE_AFTER_INVALID');
 assert.equal(s.delivery,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
// Controls from a non-LIGHT received work are not globally stripped by this patch.
for(const [id,raw] of [['C11-01','\n'],['C11-02','\r'],['C11-03','\u2028'],['C11-04','\u2029']]) test(id+' earlier structural guard remains',()=>stopped(apply('はた',[{start:1,end:2}],1,1,raw),/LIGHT_EDIT_STRUCTURAL_INSERT_DENIED/));
test('C11-05 Unicode bidi Cf remains forbidden',()=>stopped(apply('はた',[{start:1,end:2}],1,1,'\u202e'),/LIGHT_EDIT_FORMAT_CONTROL_DENIED/));
test('C11-06 unauthorized grapheme mutation still rejected',()=>stopped(apply('はた',[{start:1,end:2}],1,1,'\u3099'),/LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED/));
test('C11-07 LF deletion remains forbidden',()=>stopped(apply('は\nた',[{start:1,end:2}],1,2,''),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
test('C11-08 CRLF blanking remains forbidden',()=>stopped(apply('は\r\nた',[{start:1,end:3}],1,3,' '),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
test('C11-09 allowed one character correction remains legal',()=>success(apply('はた',[{start:1,end:2}],1,2,'だ')));
test('C11-10 allowed punctuation insertion remains legal',()=>success(apply('はた',[{start:1,end:2}],1,1,'、')));
test('B11-08 VISUAL_REFLOW may still legally add a standalone separator',()=>{
 const before='鍵。\n扉。',after='鍵。\n＊\n扉。';
 let s=until(createEditorSession(light(before,[{start:0,end:1}])),'VISUAL_REFLOW');
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
