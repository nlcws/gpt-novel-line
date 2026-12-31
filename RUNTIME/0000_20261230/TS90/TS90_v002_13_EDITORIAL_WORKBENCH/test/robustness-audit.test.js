import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,A,send,scenes,issue,auditOutput,nextOutput,until,finish,editing,editOutput} from './helpers.js';
const rejected=(s,regex)=>{assert.match(s.state,/^(STOP|HOLD)/);assert.match(s.reason??'',regex);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');};

test('ROB01 frozen issue classification cannot mutate in recheck',()=>{
 let s=editing();s=send(s,editOutput(s,0,1,''));const o=nextOutput(s);o.issues[0].operation='MOVE';o.issues[0].expected_effect='rewritten target';o.issues[0].baseline_anchor=A(s.baseline.text,1,2);s=send(s,o);rejected(s,/ISSUE_IDENTITY_CHANGED/);
});
test('ROB02 full reversal cannot retain historical RESOLVED evidence',()=>{
 let s=editing();const original=s.baseline.text;s=send(s,editOutput(s,0,1,''));let o=nextOutput(s);const i=issue(s,'REWRITE');i.issue_id='I2';o.issues.push(i);o.decision='EDIT';o.plan={issueIds:['I2'],reason:'try reverse'};s=send(s,o);
 const before=s.pendingAction.payload.body,src=s.sources.find(x=>x.kind==='V2');const e={edit_id:'E2',op:'REWRITE',issueId:'I2',source_anchor:A(before,0,0),before:'',after:original.slice(0,1),final_anchor:A(original,0,1),issue_type:'INERT',expected_effect:'restore',impact_scope:'start',deletion_cost:'none',reason:'restore',factStatus:'EXISTING_MATERIAL_ONLY',authority:{sourceId:src.id,anchor:A(src.text)}};
 s=send(s,{baseSha:sha256(before),body:original,bodySha:sha256(original),edits:[e]});s=send(s,nextOutput(s));rejected(s,/STALE_RESOLUTION_REQUIRES_REEDIT|ISSUE_RESOLUTION_WITHOUT_CURRENT_EDIT_EFFECT|ISSUE_RESOLUTION_NET_EFFECT_REVERSED/);
});
test('ROB03 LEGAL LIGHT_PROOFREAD with zero design goals survives loss recheck',()=>{
 const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:0,end:1}];let s=editing(r,'REWRITE');assert.equal(s.designGoals.length,0);s=send(s,editOutput(s,0,1,'猫','REWRITE'));s=send(s,nextOutput(s));assert.equal(s.state,'TITLE_DECISION');assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('ROB04 issue body citation and declared scene cannot diverge',()=>{
 let s=until(createEditorSession(request()),'WHOLE_TEXT_SCENE_MAP');const t=s.pendingAction.payload.body,pos=t.indexOf('\n')+1,base=nextOutput(s).scenes[0];s=send(s,{bodySha:sha256(t),scenes:[{...base,scene_id:'S1',anchor:A(t,0,pos),layers:[]},{...base,scene_id:'S2',anchor:A(t,pos,t.length),layers:[]}]});const i=issue(s);i.scene_ids=['S2'];i.final_anchor=A(t,0,1);i.baseline_anchor=A(t,0,1);s=send(s,auditOutput(s,{decision:'EDIT',issues:[i]}));rejected(s,/ISSUE_ANCHOR_SCENE_DISJOINT/);
});
test('ROB05 light scope tracks baseline locations across edits',()=>{
 const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:0,end:1}];let s=editing(r,'REWRITE');s=send(s,editOutput(s,0,1,'','REWRITE'));let o=nextOutput(s);const newIssue=issue(s,'REWRITE');newIssue.issue_id='I2';o.issues.push(newIssue);o.decision='EDIT';o.plan={issueIds:['I2'],reason:'second edit'};s=send(s,o);let e=editOutput(s,0,1,'','REWRITE');e.edits[0].issueId='I2';e.edits[0].edit_id='E2';s=send(s,e);rejected(s,/LIGHT_EDIT_OUT_OF_SCOPE/);
});
test('ROB06 light ranges are bounded, valid and sorted at intake',()=>{
 for(const ranges of [[{start:-99,end:999999}],[{start:0,end:999999}],[{start:2,end:1}],[{start:0,end:2},{start:1,end:3}],[{start:0.5,end:3}]]){
  const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=ranges;rejected(createEditorSession(r),/LIGHT_ALLOWED_RANGE_INVALID/);
 }
 const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:0,end:1}];assert.equal(createEditorSession(r).state,'SOURCE_PRECHECK');
});
test('ROB07 modified reflow forces reanchoring, then permits a new final audit',()=>{
 let s=until(createEditorSession(request()),'VISUAL_REFLOW');const t=s.pendingAction.payload.body,after=t.replace('\n','\n\n');s=send(s,{baseSha:sha256(t),body:after,bodySha:sha256(after)});assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND');assert.notEqual(s.lastAudit.bodySha,sha256(after));s=send(s,nextOutput(s));assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY');assert.equal(s.lastAudit.bodySha,sha256(after));s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(s.lastAudit.bodySha,s.delivery?sha256(s.confirmed.text):'');
});
test('ROB08 output metadata cannot inject lines into delivery labels',()=>{
 for(const unsafe of ['SafeWork\nMALICIOUS_HEADER','SafeWork\rX','SafeWork\u2028X','SafeWork\tX']){const r=request();r.workTitle=unsafe;rejected(createEditorSession(r),/UNSAFE_DELIVERY_LABEL/);}
 const r=request();r.workTitle='安全な題名';assert.equal(finish(createEditorSession(r)).state,'SUCCESS_RUNTIME');
});
