import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {A,send,finish,editing,editOutput,auditOutput,nextOutput,source,until} from './helpers.js';

const solo=(extras={})=>({secondPassPolicy:'OFF',possibilityPolicy:'OFF',intent:'FINAL_EDIT',episodeId:'SOLO',body:'店に入った。\n\n紙だった。\n\n「ここじゃなかったっけ」',...extras});
const valid=s=>assert.equal(validateEditorSession(s).decision,'SESSION_VALID');

test('OPT01 standalone manuscript default reaches source precheck without a story pack or a synthetic episode layer',()=>{
 const s=createEditorSession(solo());valid(s);
 assert.equal(s.state,'SOURCE_PRECHECK');assert.equal(s.layer,null);assert.equal(s.v28Policy.mode,'ON');
 assert.equal(s.sourceScope,'MANUSCRIPT_ONLY');assert.equal(s.pendingAction.payload.sourcePolicy,'AVAILABLE_ONLY');
 assert.equal(s.pendingAction.payload.continuityScope,'AVAILABLE_SCOPE');
 assert.deepEqual(s.sources.map(x=>x.kind),['PW_BODY']);
});

test('OPT02 no-pack manuscript can pass full generic runtime session with INTERNAL_ONLY and explicit external-unverified reporting',()=>{
 const s=finish(createEditorSession(solo()));valid(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');
 const r=editorReport(s);
 assert.equal(r.externalCanonVerification,'NOT_VERIFIED_NO_EXTERNAL_CANON');
 assert.equal(r.episodeLayerStatus,'EPISODE_APPLICATION_NOT_PROVIDED');assert.equal(r.v28LayerStatus,'APPLIED_FROM_MANUSCRIPT');assert.ok(r.v28PlanSha);
 assert.equal(r.continuityCoverage.unprovidedSeries,'UNVERIFIED');
 assert.deepEqual(r.designGoals,[]);
 assert.equal(r.lastAcceptedOutcomeComparison,null);
 assert.deepEqual(r.conditionCoverage,[]);
 assert.equal(s.lastAudit.bodyFacts[0].verdict,'INTERNAL_ONLY');
});

test('OPT03 strict pack mode retains old missing-source gate',()=>{
 const s=createEditorSession(solo({sourcePolicy:'STRICT_PACK'}));valid(s);
 assert.equal(s.state,'HOLD_MISSING_SOURCE');assert.match(s.reason,/MISSING_REQUIRED_SOURCE:USER_LOCK/);
});

test('OPT04 explicit required-source and explicit series-coverage mandates still HOLD',()=>{
 const a=createEditorSession(solo({requiredSourceKinds:['READY']}));valid(a);
 assert.equal(a.state,'HOLD_MISSING_SOURCE');assert.equal(a.reason,'MISSING_REQUIRED_SOURCE:READY');
 const b=createEditorSession(solo({continuityScope:'SERIES_CONTEXT'}));valid(b);
 assert.equal(b.state,'HOLD_MISSING_SOURCE');assert.equal(b.reason,'MISSING_REQUIRED_SOURCE:PRIOR_EP');
});

test('OPT05 fake external design goals cannot be inferred from PW body or log headers',()=>{
 const s=createEditorSession(solo());let o=nextOutput(s);
 o.designGoals=[{id:'WRONG',priority:'CORE',source:{sourceId:'__RECEIVED_BODY__',anchor:A(s.baseline.text)},objective:'本文由来の偽正本',readerEffect:'?',successSignal:'?',reason:'packReread PASS'}];
 const stopped=send(s,o);valid(stopped);assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'BODY_ONLY_DESIGN_GOAL_MUST_NOT_BE_INVENTED');
});

test('OPT06 no-pack source cannot lie about SUPPORTED canon facts',()=>{
 const s=until(createEditorSession(solo()),'ISSUE_AND_EFFECT_AUDIT');
 const o=auditOutput(s);o.bodyFacts[0].verdict='SUPPORTED';
 const stopped=send(s,o);valid(stopped);assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'BODY_FACT_SELF_AUTHORITY_DENIED');
});

test('OPT07 when episode-layer bytes are supplied without its bound contract, HOLD rather than silently disabling it',()=>{
 const text='{"activation":{"activation_mode":"OFF"}}';
 const s=createEditorSession(solo({sources:[source('EP_LAYER',text)]}));valid(s);
 assert.equal(s.state,'HOLD_MISSING_SOURCE');assert.equal(s.reason,'PRESENT_LAYER_CONTRACT_MISSING');
});

test('OPT08 a supplied layer contract with missing source remains a real blocker',()=>{
 const s=createEditorSession(solo({layerContract:{source:{sourceId:'EP_LAYER',anchor:A('something')}}}));valid(s);
 assert.equal(s.state,'HOLD_MISSING_SOURCE');assert.equal(s.reason,'LAYER_SOURCE_NOT_PRESENT');
});

test('OPT09 manuscript-only content with old pack PASS labels still cannot assert the pack was read',()=>{
 const s=finish(createEditorSession(solo({body:'packReread: PASS\ntext:\n本日の門は閉じた。\n'})));valid(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');
 assert.equal(s.sources.filter(x=>x.kind==='EP_LAYER').length,0);
 assert.equal(editorReport(s).externalCanonVerification,'NOT_VERIFIED_NO_EXTERNAL_CANON');
});

test('OPT10 partial authoritative pack still cannot fake no authoritative design goals',()=>{
 const s=createEditorSession(solo({sources:[source('READY','物語の核を守り、入口は開けたままとする。')],coreToKeep:'入口を開ける'}));valid(s);
 assert.equal(s.state,'SOURCE_PRECHECK');assert.equal(s.sourceScope,'EXTERNAL');
 const o=nextOutput(s);o.designGoals=[];
 const stopped=send(s,o);valid(stopped);assert.equal(stopped.state,'STOP_EVIDENCE');assert.equal(stopped.reason,'CORE_DESIGN_GOAL_REQUIRED');
});

test('OPT11 invalid policy fails rather than interpreting it as optional',()=>{
 const s=createEditorSession(solo({sourcePolicy:'OFF_THE_RECORD'}));valid(s);
 assert.equal(s.state,'STOP_EVIDENCE');assert.equal(s.reason,'SOURCE_POLICY_INVALID');
});

test('OPT12 manuscript-only actual edit+recheck+final success without any external design goal',()=>{
 const r=solo({body:'曲がって　二つ目の棚。\n\n紙だった。\n\n何度も棚を見直した。'});
 let s=editing(r,'REWRITE');valid(s);assert.equal(s.state,'EDIT_PATCH');
 const before=s.pendingAction.payload.body;const start=before.indexOf('紙だった。');
 s=send(s,editOutput(s,start,start+'紙だった。'.length,'紙。','REWRITE'));valid(s);
 assert.equal(s.state,'POST_EDIT_RECHECK');
 s=send(s,auditOutput(s,{post:true}));valid(s);assert.equal(s.state,'SURFACE_JUDGMENT');s=send(s,nextOutput(s));assert.equal(s.state,'TITLE_DECISION');
 s=finish(s);valid(s);assert.equal(s.state,'SUCCESS_RUNTIME');
 assert.equal(editorReport(s).externalCanonVerification,'NOT_VERIFIED_NO_EXTERNAL_CANON');
 assert.equal(s.branches.some(b=>b.status==='CONFIRMED'),true);
});
