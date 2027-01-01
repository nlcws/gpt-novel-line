// W8 regressions: explicit lines only, without discarding incidental Unicode / whitespace.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,lexical,reflow} from '../src/editorial-evidence.js';
import {request,until,send,nextOutput,finish} from './helpers.js';

const BASE='鍵。\n扉。';
const DIVIDED='鍵。\n＊\n扉。';
function attempt(before,after) {
 let s=until(createEditorSession(request('OFF',before)),'VISUAL_REFLOW');
 assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 if(s.state!=='STOP_UNSAFE_EDIT'&&s.state!=='HOLD_EDITOR_REVIEW') {
  s=finish(s);
 }
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return s;
}
const adversarial=[
 ['F08-01a new divider with tabs',BASE,'鍵。\n\t＊\t\n扉。'],
 ['F08-01b existing divider with tabs',DIVIDED,'鍵。\n\t＊\t\n扉。'],
 ['F08-01c new divider with ASCII spaces',BASE,'鍵。\n ＊ \n扉。'],
 ['F08-01d new divider with ideographic spaces',BASE,'鍵。\n　＊　\n扉。'],
 ['F08-01e new divider with form feed',BASE,'鍵。\n\f＊\f\n扉。'],
 ['F08-01f new divider with FEFF',BASE,'鍵。\n\ufeff＊\ufeff\n扉。'],
];
for(const [name,before,after] of adversarial) test(name+' MUST STOP without delivery',()=>{
 const s=attempt(before,after);
 assert.equal(s.state,'STOP_UNSAFE_EDIT',name+': '+s.state);
 assert.match(s.reason,/VISUAL_REFLOW_LEXICAL_CHANGE/);
 assert.equal(s.delivery??null,null);
 assert.equal(s.artifact??null,null);
});

test('C08-01 legal standalone ＊ line addition must pass full delivery',()=>{
 const s=attempt(BASE,DIVIDED);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.ok(s.delivery?.files?.['TMP_TS90_FINAL_BODY.txt']?.includes('＊'));
});
test('C08-02 adding a tab to a normal prose line must stop',()=>{
 const s=attempt(BASE,'鍵。\n\t扉。');
 assert.equal(s.state,'STOP_UNSAFE_EDIT');
});
test('C08-03 changing existing spaces on a decorated line must stop',()=>{
 const s=attempt('鍵。\n ＊ \n扉。','鍵。\n　＊　\n扉。');
 assert.equal(s.state,'STOP_UNSAFE_EDIT');
});
test('C08-04 preexisting decorated divider stays lexical and may be preserved',()=>{
 const before='鍵。\n\t＊\t\n扉。',after='鍵。\n\n\t＊\t\n扉。';
 const s=attempt(before,after);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.ok(s.delivery?.files?.['TMP_TS90_FINAL_BODY.txt']?.includes('\t＊\t'));
});
test('C08-05 plain literal divider line deletion is legal',()=>{
 const s=attempt(DIVIDED,BASE);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C08-06 plain divider relocated while lexical text preserved is legal',()=>{
 const before='鍵。\n＊\n扉。\n結び。',after='鍵。\n扉。\n＊\n結び。';
 const s=attempt(before,after);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
});
test('C08-07 lexical retains whitespace and control chars on ＊-adjacent lines',()=>{
 for(const x of ['\t',' ','　','\f','\ufeff']) {
  assert.notEqual(lexical(BASE),lexical('鍵。\n'+x+'＊'+x+'\n扉。'));
  assert.throws(()=>reflow(BASE,'鍵。\n'+x+'＊'+x+'\n扉。'),/VISUAL_REFLOW_LEXICAL_CHANGE/);
 }
 assert.equal(lexical(BASE),lexical(DIVIDED));
});
