import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {request,editing,send,nextOutput,editOutput,finish,issue} from './helpers.js';

const light=(ranges=[{start:0,end:1}])=>{const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=ranges;return r;};
const reject=(s,reason)=>{
 assert.match(s.state,/^(STOP|HOLD)/,s.state);
 assert.match(s.reason??'',reason);
 assert.equal(s.artifact,null);assert.equal(s.delivery,null);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
};
const secondEditPlan=(s)=>{
 let o=nextOutput(s);
 const i=issue(s,'REWRITE');i.issue_id='I2';o.issues.push(i);o.decision='EDIT';o.plan={issueIds:['I2'],reason:'proofread again within original scope'};
 return send(s,o);
};

test('F07-01 authorized 1 code unit may not mint 602',()=>{
 const r=light();let s=editing(r,'REWRITE');s=send(s,editOutput(s,0,1,'猫'.repeat(301),'REWRITE'));
 reject(s,/LIGHT_SCOPE_GROWTH_EXCEEDED/);
});
test('F07-02 right-boundary insertion may not mint 602',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,1,1,'猫'.repeat(301),'REWRITE'));
 reject(s,/LIGHT_SCOPE_GROWTH_EXCEEDED/);
});
test('F07-03 gradual amplification cannot reuse generated origins as unlimited budget',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,0,1,'猫猫','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');s=secondEditPlan(s);
 assert.equal(s.state,'EDIT_PATCH');
 const o=editOutput(s,1,2,'猫'.repeat(301),'REWRITE');o.edits[0].issueId='I2';o.edits[0].edit_id='E2';
 s=send(s,o);reject(s,/LIGHT_SCOPE_GROWTH_EXCEEDED/);
});
test('LIGHT permits normal same-size correction through final delivery',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,0,1,'錠','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('LIGHT permits short punctuation at authorized right edge',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,1,1,'、','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');
});
test('LIGHT permits correction of minted text without increasing scope',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,0,1,'猫猫','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');s=secondEditPlan(s);
 const o=editOutput(s,1,2,'犬','REWRITE');o.edits[0].issueId='I2';o.edits[0].edit_id='E2';
 s=send(s,o);
 assert.equal(s.state,'POST_EDIT_RECHECK');
});
test('LIGHT restricts structural paragraph creation through EDIT_PATCH',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,0,1,'猫\n犬','REWRITE'));
 reject(s,/LIGHT_EDIT_STRUCTURAL_INSERT_DENIED/);
});
test('LIGHT rejects cumulative growth past original allowance',()=>{
 let s=editing(light(),'REWRITE');s=send(s,editOutput(s,0,1,'猫猫猫','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');s=secondEditPlan(s);
 const o=editOutput(s,3,3,'！','REWRITE');o.edits[0].issueId='I2';o.edits[0].edit_id='E2';
 s=send(s,o);reject(s,/LIGHT_SCOPE_GROWTH_EXCEEDED/);
});
test('LIGHT coalesces adjacent ranges for bounded correction, disjoint grants remain disjoint',()=>{
 const r=light([{start:0,end:1},{start:1,end:2}]);let s=editing(r,'REWRITE');s=send(s,editOutput(s,0,2,'猫犬','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');
 const disjoint=light([{start:0,end:1},{start:2,end:3}]);s=editing(disjoint,'REWRITE');s=send(s,editOutput(s,0,3,'猫犬','REWRITE'));
 reject(s,/LIGHT_EDIT_OUT_OF_SCOPE/);
});
