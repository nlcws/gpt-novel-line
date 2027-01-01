import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {A,source,request,until,send,nextOutput,auditOutput,issue,editing,editOutput,finish} from './helpers.js';
const bad=(s,reason)=>{assert.match(s.state,/^(STOP|HOLD)/,JSON.stringify(s));if(reason)assert.match(s.reason,reason);};
const setup=()=>createEditorSession(request());
const ready=()=>until(setup(),'ISSUE_AND_EFFECT_AUDIT');

// Tests verify the contract and evidence chain, not artistic merit.
test('GO01 final edit requires a genuine frozen core design goal',()=>{
 const s=setup(),o=nextOutput(s);o.designGoals=[];bad(send(s,o),/CORE_DESIGN_GOAL_REQUIRED/);
});
test('GO02 editor cannot invent design goal from the draft',()=>{
 const s=setup(),o=nextOutput(s);o.designGoals[0].source={sourceId:'__RECEIVED_BODY__',anchor:A(s.baseline.text)};
 bad(send(s,o),/DESIGN_GOAL_WRONG_AUTHORITY/);
});
test('GO03 prose layer cannot grant design authority',()=>{
 const s=setup(),o=nextOutput(s);o.designGoals[0].source={sourceId:'EP_LAYER',anchor:A(s.sources.find(x=>x.kind==='EP_LAYER').text)};
 bad(send(s,o),/DESIGN_GOAL_WRONG_AUTHORITY/);
});
test('GO04 execution instructions cannot be promoted to the goal',()=>{
 const r=request();r.sources.push(source('EXECUTION_QUEUE','今から原稿を読んで提出する。'));
 const s=createEditorSession(r),o=nextOutput(s);const doc=s.sources.find(x=>x.kind==='EXECUTION_QUEUE');
 o.requirements=o.requirements.filter(q=>q.source.sourceId!==doc.id);o.designGoals[0].source={sourceId:doc.id,anchor:A(doc.text)};bad(send(s,o),/DESIGN_GOAL_WRONG_AUTHORITY/);
});
test('GO05 design goal must cite a substantial present source span',()=>{
 const s=setup(),o=nextOutput(s);o.designGoals[0].source.anchor=A(s.sources.find(x=>x.kind==='READY').text,0,2);
 bad(send(s,o),/DESIGN_GOAL_SOURCE_TOO_THIN/);
});
test('GO06 all design goals must be audited, not inferred from layer statuses',()=>{
 const s=ready(),o=nextOutput(s);o.goalCoverage=[];bad(send(s,o),/GOAL_COVERAGE_SET_MISMATCH/);
});
test('GO07 goal not achieved cannot be final KEEP',()=>{
 const s=ready(),o=nextOutput(s);const i=issue(s,'REWRITE','STORY_PURPOSE');i.goalTargets=['G_CORE'];o.issues=[i];o.goalCoverage[0]={...o.goalCoverage[0],verdict:'PARTIAL',issueIds:['I1'],reason:'設計目的が説明で弱くなる。'};
 const result=send(s,o);assert.equal(result.state,'HOLD_EDITOR_REVIEW');
});
test('GO08 goal deficit has to name an actionable existing issue',()=>{
 const s=ready(),o=nextOutput(s);o.goalCoverage[0].verdict='MISALIGNED';bad(send(s,o),/GOAL_GAP_WITHOUT_ACTIONABLE_ISSUE/);
});
test('GO09 goal repair can only be claimed after linked actual rewrite',()=>{
 const s=ready(),i=issue(s,'REWRITE','STORY_PURPOSE');i.goalTargets=['G_CORE'];
 const o=auditOutput(s,{decision:'EDIT',issues:[i]});o.goalCoverage[0].verdict='PARTIAL';o.goalCoverage[0].issueIds=['I1'];
 let st=send(s,o);assert.equal(st.state,'EDIT_PATCH');let patch=editOutput(st,0,1,'鍵束','REWRITE');patch.edits[0].issue_type='STORY_PURPOSE';st=send(st,patch);
 let post=nextOutput(st);post.goalCoverage[0].issueIds=[];bad(send(st,post),/GOAL_RECOVERY_WITHOUT_ACTUAL_EDIT/);
});
test('GO10 comparative recheck must bind both original and previous draft hashes',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.outcomeComparison.baselineSha='f'.repeat(64);bad(send(s,o),/OUTCOME_COMPARISON_BINDING_REQUIRED/);
});
test('GO11 comparative recheck requires a real alternative, not only a self-congratulatory verdict',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.outcomeComparison.alternatives=[];bad(send(s,o),/OUTCOME_ALTERNATIVE_ASSESSMENT_REQUIRED/);
});
test('GO12 acknowledged loss versus the baseline rolls the candidate back',()=>{
 let s=editing(request(),'REWRITE');const previous=s.confirmed.sha256;s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.outcomeComparison.againstBaseline='DEGRADED';s=send(s,o);
 assert.equal(s.state,'POST_EDIT_RECHECK');assert.equal(s.candidate,null);assert.equal(s.confirmed.sha256,previous);assert.equal(s.branches[0].status,'ROLLED_BACK');
});
test('GO13 uncertain improvement versus the immediately previous draft is not accepted',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.outcomeComparison.againstPrevious='UNVERIFIED';s=send(s,o);
 assert.equal(s.candidate,null);assert.equal(s.branches[0].status,'ROLLED_BACK');
});
test('GO14 KEEP is legitimate when design target is achieved with no forced edits',()=>{
 const s=finish(setup());assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(s.iteration,0);
 const report=editorReport(s);assert.equal(report.designGoals[0].id,'G_CORE');assert.equal(report.goalCoverage[0].verdict,'ACHIEVED');
});
test('GO15 successful rewrite retains explicit before/after comparison in report',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');
 const report=editorReport(s);assert.equal(report.lastAcceptedOutcomeComparison.againstPrevious,'IMPROVED');assert.equal(report.lastAcceptedOutcomeComparison.goalIds[0],'G_CORE');
});
test('GO16 a goal issue cannot target a nonexisting design objective',()=>{
 const s=ready(),i=issue(s,'REWRITE','STORY_PURPOSE');i.goalTargets=['UNLISTED'];const o=auditOutput(s,{decision:'EDIT',issues:[i]});bad(send(s,o),/ISSUE_GOAL_TARGETS_INVALID/);
});
test('GO17 layer can be superseded in favor of an achieved design goal, with a visible tradeoff',()=>{
 const s=until(createEditorSession(request('SELECT')),'ISSUE_AND_EFFECT_AUDIT'),o=nextOutput(s);
 o.layerCoverage[0].verdict='SUPERSEDED';o.layerCoverage[0].strategyAlternative='A quieter action route without repeated instrument readouts.';o.layerCoverage[0].costAvoided='Avoids breaking the quiet close with another mechanical beat.';o.layerCoverage[0].goalIds=['G_CORE'];
 const requirement=o.conditionCoverage.find(x=>x.id==='LAYER_REQ_SURFACE_AXIS');requirement.verdict='REPLACED_WITH_GOAL_STRATEGY';
 const res=send(s,o);assert.equal(res.state,'TITLE_DECISION');assert.equal(finish(res).state,'SUCCESS_RUNTIME');
});
test('GO18 a story hard condition cannot be relabeled as a layer strategy',()=>{
 const s=until(createEditorSession(request('SELECT')),'ISSUE_AND_EFFECT_AUDIT'),o=nextOutput(s);
 o.conditionCoverage[0].verdict='REPLACED_WITH_GOAL_STRATEGY';
 bad(send(s,o),/NON_LAYER_REQUIREMENT_CANNOT_BE_SUPERSEDED/);
});
test('GO19 an unresolved design objective cannot justify superseding a layer',()=>{
 const s=until(createEditorSession(request('SELECT')),'ISSUE_AND_EFFECT_AUDIT'),o=nextOutput(s);
 o.layerCoverage[0].verdict='SUPERSEDED';o.layerCoverage[0].strategyAlternative='Remove a rigid rhythmic rule.';o.layerCoverage[0].costAvoided='Heavy mechanical voice.';o.layerCoverage[0].goalIds=['G_CORE'];
 const issueObject=issue(s,'REWRITE','STORY_PURPOSE');issueObject.goalTargets=['G_CORE'];o.issues=[issueObject];o.goalCoverage[0].verdict='PARTIAL';o.goalCoverage[0].issueIds=['I1'];
 bad(send(s,o),/LAYER_SUPERSESSION_GOAL_NOT_ACHIEVED/);
});
test('GO20 a supersession without alternative and cost cannot be accepted',()=>{
 const s=until(createEditorSession(request('SELECT')),'ISSUE_AND_EFFECT_AUDIT'),o=nextOutput(s);
 o.layerCoverage[0].verdict='SUPERSEDED';o.layerCoverage[0].goalIds=['G_CORE'];
 bad(send(s,o),/LAYER_SUPERSESSION_RATIONALE_REQUIRED/);
});
test('GO21 a layer issue remains open if the goal strategy is not explicitly superseded',()=>{
 const s=until(createEditorSession(request('SELECT')),'ISSUE_AND_EFFECT_AUDIT'),o=nextOutput(s);
 o.layerCoverage[0].verdict='UNDERAPPLIED';bad(send(s,o),/LAYER_GAP_WITHOUT_ACTIONABLE_ISSUE/);
});
