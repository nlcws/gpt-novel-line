import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,until,send,issue,auditOutput,nextOutput,finish,A} from './helpers.js';
function rejected(s,why){assert.match(s.state,/^(STOP|HOLD)/);assert.match(s.reason??'',why);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');assert.equal(s.delivery??null,null);}
function replaceEdits(s,spec){
 const before=s.pendingAction.payload.body;let candidate='',cursor=0,edits=[];
 const authority={sourceId:'V2',anchor:A(s.sources.find(x=>x.id==='V2').text)};
 for(const {start,end,after,id,issueId} of spec){
  candidate+=before.slice(cursor,start);const finalStart=candidate.length;candidate+=after;cursor=end;
  edits.push({edit_id:id,op:'REWRITE',issueId,source_anchor:A(before,start,end),before:before.slice(start,end),after,final_anchor:A(candidate,finalStart,finalStart+after.length),issue_type:'INERT',expected_effect:'既存動作を維持して整理する。',impact_scope:'当該箇所と前後',deletion_cost:'因果は保持',reason:'校正対象の再記述',factStatus:'EXISTING_MATERIAL_ONLY',authority});
 }
 candidate+=before.slice(cursor);
 return {baseSha:sha256(before),body:candidate,bodySha:sha256(candidate),edits};
}
test('AUD2-A1 partial reversal of historical I1 while I2 survives cannot finish',()=>{
 let s=until(createEditorSession(request()),'ISSUE_AND_EFFECT_AUDIT');const baseline=s.baseline.text;
 const i1=issue(s,'REWRITE');i1.baseline_anchor=A(baseline,0,1);i1.final_anchor=A(baseline,0,1);
 const pos2=baseline.indexOf('机');const i2=issue(s,'REWRITE');i2.issue_id='I2';i2.baseline_anchor=A(baseline,pos2,pos2+1);i2.final_anchor=A(baseline,pos2,pos2+1);
 s=send(s,auditOutput(s,{decision:'EDIT',issues:[i1,i2]}));assert.equal(s.state,'EDIT_PATCH');
 s=send(s,replaceEdits(s,[{start:0,end:1,after:'錠',id:'ED1',issueId:'I1'},{start:pos2,end:pos2+1,after:'棚',id:'ED2',issueId:'I2'}]));
 assert.equal(s.state,'POST_EDIT_RECHECK');let o=nextOutput(s);const after1=s.candidate.text;
 const i3=issue(s,'REWRITE');i3.issue_id='I3';i3.baseline_anchor=A(baseline,0,1);i3.final_anchor=A(after1,0,1);
 o.issues.push(i3);o.decision='EDIT';o.plan={issueIds:['I3'],reason:'original fix reversal'};
 s=send(s,o);assert.equal(s.state,'EDIT_PATCH');
 s=send(s,replaceEdits(s,[{start:0,end:1,after:'鍵',id:'ED3',issueId:'I3'}]));assert.equal(s.state,'POST_EDIT_RECHECK');
 assert.deepEqual(s.pendingResolutionInvalidations,['I1']);
 s=send(s,nextOutput(s));rejected(s,/STALE_RESOLUTION_REQUIRES_REEDIT:I1|ISSUE_RESOLUTION_WITHOUT_CURRENT_EDIT_EFFECT/);
});
for(const mode of ['UNTESTED','SELF_RECHECK'])test('AUD2-A2 FINAL_EDIT cannot finalize without director verdict: '+mode,()=>{
 let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');const t=s.pendingAction.payload.body;
 const o={mode,bodySha:sha256(t)};if(mode==='SELF_RECHECK')Object.assign(o,{reason:'only a self recheck',actual:A(t)});
 s=send(s,o);rejected(s,/EDITOR_FINAL_JUDGMENT_REQUIRED/);
 assert.equal(editorReport(s).editorialJudgmentStatus,'UNTESTED');
});
for(const marker of ['\u2028','\u2029','\u0000','\t'])test('AUD2-A4 title control forbidden: U+'+marker.codePointAt(0).toString(16).padStart(4,'0'),()=>{
 let s=until(createEditorSession(request()),'TITLE_DECISION');const t=s.pendingAction.payload.body;
 const selectedTitle='Safe'+marker+'INJECTED';
 s=send(s,{bodySha:sha256(t),selectedTitle,reason:'control character test',candidates:[{title:selectedTitle,reason:'existing body',newFact:false,actual:A(t)}]});
 rejected(s,/TITLE_EVIDENCE_REQUIRED/);
});
test('AUD2-A4 unselected candidate with control is also rejected',()=>{
 let s=until(createEditorSession(request()),'TITLE_DECISION');const t=s.pendingAction.payload.body;
 s=send(s,{bodySha:sha256(t),selectedTitle:'Valid',reason:'choice',candidates:[{title:'Valid',reason:'body',newFact:false,actual:A(t)},{title:'Unsafe\tName',reason:'body',newFact:false,actual:A(t)}]});
 rejected(s,/TITLE_CANDIDATE_INVALID/);
});
test('AUD2-A3 LIGHT_PROOFREAD allows visual-only global reflow but not lexical edit',()=>{
 const r=request();r.intent='LIGHT_PROOFREAD';r.allowedRanges=[{start:0,end:1}];
 let s=until(createEditorSession(r),'VISUAL_REFLOW');const before=s.pendingAction.payload.body,index=before.lastIndexOf('\n');
 const after=before.slice(0,index)+'\n'+before.slice(index);
 s=send(s,{baseSha:sha256(before),body:after,bodySha:sha256(after)});
 assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND');s=send(s,nextOutput(s));s=finish(s);
 assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 const x=until(createEditorSession(r),'VISUAL_REFLOW');const invalid=x.pendingAction.payload.body.replace('机','棚');
 rejected(send(x,{baseSha:sha256(x.pendingAction.payload.body),body:invalid,bodySha:sha256(invalid)}),/VISUAL_REFLOW_LEXICAL_CHANGE/);
});
