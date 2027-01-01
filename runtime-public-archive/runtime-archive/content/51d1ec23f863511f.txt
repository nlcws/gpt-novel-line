import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEditorSession,resumeEditorSession} from '../src/runtime-engine.js';
import {MODEL_FIRST_EDITORIAL_CHARTER,BOOT_READ_ORDER,RUNTIME_VERSION,VERSION} from '../src/program.js';
import {request,until} from './helpers.js';

test('v002.12 active major stays 2 and generic charter is a boot source',()=>{
 assert.match(RUNTIME_VERSION,/^ts90-v002\.13-/);assert.equal(VERSION,'2.13.0');
 assert.ok(BOOT_READ_ORDER.includes(MODEL_FIRST_EDITORIAL_CHARTER));
 const text=readFileSync(new URL('../'+MODEL_FIRST_EDITORIAL_CHARTER,import.meta.url),'utf8');
 assert.match(text,/full current reasoning/);
 assert.match(text,/punctuation/);
 assert.match(text,/explicit user approval/);
});

test('v002.4 FINAL_EDIT exposes model-first charter to host in first pass',()=>{
 const s=createEditorSession(request());
 assert.equal(s.pendingAction.actionType,'SOURCE_PRECHECK');
 assert.equal(s.pendingAction.payload.modelFirstEditorialPolicy.contract,MODEL_FIRST_EDITORIAL_CHARTER);
 assert.match(s.pendingAction.payload.modelFirstEditorialPolicy.sourceMaterialPolicy,/RECOMPOSE/);
});

test('v002.4 selector and final judgment both inherit open artistic policy',()=>{
 const r=request();r.secondPassPolicy='ADAPTIVE';
 const s=until(createEditorSession(r),'SECOND_PASS_SELECT');
 assert.equal(s.state,'SECOND_PASS_SELECT');
 assert.equal(s.pendingAction.payload.modelFirstEditorialPolicy.qualityAuthority,'CURRENT_HOST_MODEL_WITH_EDITORIAL_RESPONSIBILITY');
 const ordinary=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');
 assert.equal(ordinary.pendingAction.payload.modelFirstEditorialPolicy.finalJudge,'HOST_EXPLICIT_PASS_OR_HOLD_USER_FINAL_EVALUATOR_AND_ADOPTER');
 assert.equal(ordinary.pendingAction.payload.modelFirstEditorialPolicy.objective,'MAXIMUM_ATTAINABLE_WORK_NOT_LOWEST_RISK');
 assert.equal(ordinary.pendingAction.payload.modelFirstEditorialPolicy.challengerPolicy,'ONE_REAL_NONSELECTED_FULL_VARIANT_OR_EXCERPT_TRIAL_REQUIRED');
});

test('v002.4 BOOT and CONSULT do not implicitly enable final editing',()=>{
 const boot=createEditorSession();assert.equal(boot.state,'WAIT_FOR_RECEIVABLE_TEXT');
 const consult=createEditorSession({intent:'CONSULT',command:'確認のみ'});
 assert.equal(consult.pendingAction.actionType,'CONSULT');
 assert.equal(Object.hasOwn(consult.pendingAction.payload,'modelFirstEditorialPolicy'),false);
});
