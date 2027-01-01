import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession, validateEditorSession} from '../src/runtime-engine.js';
import {request, editing, send, editOutput, nextOutput, finish, until} from './helpers.js';
import {sha256} from '../src/editorial-evidence.js';

const light=(body,ranges)=>{const r=request('OFF',body);r.intent='LIGHT_PROOFREAD';r.allowedRanges=ranges;return r;};
function apply(body,ranges,start,end,replacement){
 let s=editing(light(body,ranges),'REWRITE');
 assert.equal(s.state,'EDIT_PATCH',s.reason);
 s=send(s,editOutput(s,start,end,replacement,'REWRITE'));
 return s;
}
function stopped(s,why){
 assert.equal(s.state,'STOP_UNSAFE_EDIT',s.reason);
 assert.match(s.reason,why);
 assert.equal(s.artifact,null);assert.equal(s.delivery,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
}
function success(s){
 assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);
 s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
// F10: Boundaries of a permitted correction must not modify a grapheme
// containing any code unit whose original provenance is not authorized.
test('F10-01a reject combining dakuten on unpermitted は',()=>stopped(apply('はた',[{start:1,end:2}],1,1,'\u3099'),/LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED/));
test('F10-01b reject emoji variation selector on unpermitted ☺',()=>stopped(apply('☺あ',[{start:1,end:2}],1,1,'\ufe0f'),/LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED/));
test('F10-01c reject ZWJ gender/profession emoji appended to unpermitted woman',()=>stopped(apply('👩あ',[{start:2,end:3}],2,3,'\u200d💻'),/LIGHT_EDIT_FORMAT_CONTROL_DENIED|LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED/));
test('F10-01d reject bidi override from within authorized range',()=>stopped(apply('あabc',[{start:0,end:1}],1,1,'\u202e'),/LIGHT_EDIT_FORMAT_CONTROL_DENIED/));
test('F10-02a reject changing LF to space',()=>stopped(apply('は\nた',[{start:1,end:2}],1,2,' '),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
test('F10-02b reject deleting LF via REWRITE empty after',()=>stopped(apply('は\nた',[{start:1,end:2}],1,2,''),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
test('F10-02c reject replacing CRLF with ordinary space',()=>stopped(apply('は\r\nた',[{start:1,end:3}],1,3,' '),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
// Nine controls corresponding to the external independent audit.
test('C10-01 reject direct unpermitted first grapheme rewrite',()=>stopped(apply('はた',[{start:1,end:2}],0,1,'ば'),/LIGHT_EDIT_OUT_OF_SCOPE/));
test('C10-03 allow authorized one-character proofread through final delivery',()=>success(apply('はた',[{start:1,end:2}],1,2,'だ')));
test('C10-04 new LF in LIGHT remains forbidden',()=>stopped(apply('はた',[{start:0,end:1}],1,1,'\n'),/LIGHT_EDIT_STRUCTURAL_INSERT_DENIED/));
test('C10-06 ordinary punctuation at allowed boundary is legal',()=>success(apply('はた',[{start:1,end:2}],1,1,'、')));
test('C10-09 reject excessive growth from one-character island',()=>stopped(apply('はた',[{start:1,end:2}],1,1,'猫'.repeat(301)),/LIGHT_SCOPE_GROWTH_EXCEEDED/));
test('C10-07 correction of a fully authorized combining grapheme can proceed',()=>success(apply('はた',[{start:0,end:1}],0,1,'ば')));
test('C10-08 allow variation selector only if whole base is authorized',()=>success(apply('☺あ',[{start:0,end:1}],1,1,'\ufe0f')));
test('C10-10 forbid removal of U+2028 or U+2029 by LIGHT',()=>stopped(apply('あ\u2028い',[{start:1,end:2}],1,2,''),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED/));
test('C10-11 forbid formatting control at interior permission boundary even if no grapheme joins',()=>stopped(apply('あた',[{start:1,end:2}],1,1,'\u2060'),/LIGHT_EDIT_FORMAT_CONTROL_DENIED/));
// Stronger invariants against the same class of bypass and false rejections.
test('B10-01 combine dakuten at an end-of-scope boundary only if left char is also permitted',()=>success(apply('はた',[{start:0,end:1}],1,1,'\u3099')));
test('B10-02 guard an initially mixed-permission grapheme against partial deletion',()=>stopped(apply('は\u3099た',[{start:1,end:2}],1,2,''),/LIGHT_UNAUTHORIZED_GRAPHEME_CHANGED/));
test('B10-03 deny CRLF to LF conversion in proofread regardless of equal lexical content',()=>stopped(apply('は\r\nた',[{start:1,end:3}],1,3,'\n'),/LIGHT_EDIT_STRUCTURAL_CHANGE_DENIED|LIGHT_EDIT_STRUCTURAL_INSERT_DENIED/));

// The display-only phase must retain its distinct right to arrange line breaks.
test('C10-05 removing an LF in VISUAL_REFLOW remains legal',()=>{
 const before='は\nた',after='はた';const r=light(before,[{start:0,end:1}]);
 let s=until(createEditorSession(r),'VISUAL_REFLOW');assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);assert.equal(s.delivery!==null,true);
});
test('C10-08 independent ＊ divider addition during VISUAL_REFLOW stays legal',()=>{
 const before='鍵。\n扉。',after='鍵。\n＊\n扉。';const r=light(before,[{start:0,end:1}]);
 let s=until(createEditorSession(r),'VISUAL_REFLOW');assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);assert.equal(s.delivery!==null,true);
});
