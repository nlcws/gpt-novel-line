import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession} from '../src/runtime-engine.js';
import {request,until,send,auditOutput,issue,nextOutput,editOutput,editing} from './helpers.js';
const denied=(s,code)=>{assert.match(s.state,/^(STOP|HOLD)/);assert.match(s.reason,code);};
const entry=(mode='OFF')=>until(createEditorSession(request(mode)),'ISSUE_AND_EFFECT_AUDIT');

test('PM01 prose-motion audit is mandatory, not a decorative recommendation',()=>{
 const s=entry(),o=nextOutput(s);delete o.proseMotion;
 denied(send(s,o),/PROSE_MOTION_AUDIT_REQUIRED/);
});
test('PM02 style revision verdict cannot be reported without an editable open issue',()=>{
 const s=entry(),o=nextOutput(s);o.proseMotion={verdict:'REWRITE_NEEDED',reason:'Short terminal sentences repeatedly flatten the intended action pressure.',actual:o.proseMotion.actual,issueIds:[]};
 denied(send(s,o),/PROSE_REWRITE_WITHOUT_EDIT_PLAN/);
});
test('PM03 genuine style issue routes to actual EDIT_PATCH instead of KEEP or PASS',()=>{
 const s=entry(),i=issue(s,'REWRITE','PROSE_RHYTHM');const o=auditOutput(s,{decision:'EDIT',issues:[i]});o.proseMotion={verdict:'REWRITE_NEEDED',reason:'End-stop repetition needs a deliberate sentence-level rewrite.',actual:o.proseMotion.actual,issueIds:['I1']};
 const result=send(s,o);assert.equal(result.state,'EDIT_PATCH');assert.deepEqual(result.pendingAction.payload.plan.issueIds,['I1']);
});
test('PM04 unverified prose motion does not grant a final title gate',()=>{
 const s=entry(),o=nextOutput(s);o.proseMotion.verdict='UNVERIFIED';
 const result=send(s,o);assert.equal(result.state,'HOLD_EDITOR_REVIEW');
});
test('LY01 non-satisfied selected effect cannot float without a concrete issue',()=>{
 const s=entry('SELECT'),o=nextOutput(s);o.layerCoverage[0].verdict='UNDERAPPLIED';
 denied(send(s,o),/LAYER_GAP_WITHOUT_ACTIONABLE_ISSUE/);
});
test('LY02 a selected deficit with scene issue becomes an actionable edit',()=>{
 const s=entry('SELECT'),i=issue(s,'REWRITE','LAYER_EFFECT');i.layerTargets=['SURFACE_AXIS'];const o=auditOutput(s,{decision:'EDIT',issues:[i]});o.layerCoverage[0].verdict='UNDERAPPLIED';o.layerCoverage[0].issueIds=['I1'];
 const result=send(s,o);assert.equal(result.state,'EDIT_PATCH');
});
test('LY03 a defect from an unselected layer cannot be disguised as an issue',()=>{
 const s=entry('SELECT'),i=issue(s,'REWRITE','LAYER_EFFECT');i.layerTargets=['PRESSURE_AXIS'];const o=auditOutput(s,{decision:'EDIT',issues:[i]});
 denied(send(s,o),/ISSUE_UNSELECTED_LAYER_TARGET/);
});
test('LY04 a previously missing layer cannot be claimed repaired without a real linked edit',()=>{
 const s=entry('SELECT'),i=issue(s,'REWRITE','LAYER_EFFECT');i.layerTargets=['SURFACE_AXIS'];let o=auditOutput(s,{decision:'EDIT',issues:[i]});o.layerCoverage[0].verdict='UNDERAPPLIED';o.layerCoverage[0].issueIds=['I1'];let state=send(s,o);assert.equal(state.state,'EDIT_PATCH');{const edit=editOutput(state,0,1,'鍵束','REWRITE');edit.edits[0].issue_type=i.issue_type;state=send(state,edit);}assert.equal(state.state,'POST_EDIT_RECHECK');o=nextOutput(state);o.layerCoverage[0].issueIds=[];
 denied(send(state,o),/LAYER_RECOVERY_WITHOUT_ACTUAL_EDIT/);
});
test('PM05 prose-motion resolution needs a real currently accepted edit transaction',()=>{
 const s=entry(),i=issue(s,'REWRITE','PROSE_RHYTHM');let o=auditOutput(s,{decision:'EDIT',issues:[i]});o.proseMotion={verdict:'REWRITE_NEEDED',reason:'Repetitions are too uniform.',actual:o.proseMotion.actual,issueIds:['I1']};let state=send(s,o);{const edit=editOutput(state,0,1,'鍵束','REWRITE');edit.edits[0].issue_type=i.issue_type;state=send(state,edit);}assert.equal(state.state,'POST_EDIT_RECHECK');o=nextOutput(state);o.proseMotion.issueIds=[];
 denied(send(state,o),/PROSE_MOTION_RECOVERY_WITHOUT_EDIT/);
});
test('PM06 punctuation rewriting is an EDIT_PATCH operation; VISUAL_REFLOW remains lexical-only',()=>{
 let s=editing(request('OFF','鍵を置く。扉は開く。'),'REWRITE');
 const text=s.pendingAction.payload.body;
 s=send(s,editOutput(s,4,5,'、','REWRITE')); // rewrites the punctuation as authorial content, not a visual reflow
 assert.equal(s.state,'POST_EDIT_RECHECK');assert.ok(s.candidate.text.includes('鍵を置く、'));
});
