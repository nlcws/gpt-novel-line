import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,resumeEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256,baselineLockedSpans,advanceLockedSpans,rebindLockedSpansAfterReflow} from '../src/editorial-evidence.js';
import {request,until,send,issue,auditOutput,nextOutput,finish,editing,editOutput,A} from './helpers.js';
function lockRequest(){
 const r=request();const src=r.sources.find(x=>x.kind==='USER_LOCK');
 src.text='固定台詞：「また明日」';src.sha256=sha256(src.text);
 r.lockedText=[{text:'「また明日」',source:{sourceId:src.id,anchor:A(src.text,src.text.indexOf('「'),src.text.length)}}];return r;
}
const rejected=(s,re)=>{assert.match(s.state,/^(STOP|HOLD)/);assert.match(s.reason,re);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');assert.equal(s.delivery??null,null);};
test('W3-01 locked dialogue relocation and equal-count replacement is denied',()=>{
 const r=lockRequest(),baseline=r.body,first=baseline.indexOf('「また明日」'),second=baseline.indexOf('扉');
 let s=until(createEditorSession(r),'ISSUE_AND_EFFECT_AUDIT');
 const i1=issue(s,'REWRITE');i1.issue_id='I1';i1.baseline_anchor=A(baseline,first,first+6);i1.final_anchor=A(baseline,first,first+6);
 const i2=issue(s,'REWRITE');i2.issue_id='I2';i2.baseline_anchor=A(baseline,second,second+1);i2.final_anchor=A(baseline,second,second+1);
 s=send(s,auditOutput(s,{decision:'EDIT',issues:[i1,i2]}));assert.equal(s.state,'EDIT_PATCH');
 const src=r.sources.find(x=>x.kind==='USER_LOCK'),authority={sourceId:src.id,anchor:A(src.text)};
 let candidate='',cursor=0;const edits=[];
 for(const [start,end,after,edit_id,issueId] of [[first,first+6,'「さようなら」','E1','I1'],[second,second+1,'「また明日」扉','E2','I2']]){
  candidate+=baseline.slice(cursor,start);const at=candidate.length;candidate+=after;cursor=end;
  edits.push({edit_id,op:'REWRITE',issueId,source_anchor:A(baseline,start,end),before:baseline.slice(start,end),after,final_anchor:A(candidate,at,at+after.length),issue_type:'INERT',expected_effect:'既存の台詞位置を保持',impact_scope:'個別箇所',deletion_cost:'原台詞位置は確定',reason:'監査反例',factStatus:'EXISTING_MATERIAL_ONLY',authority});
 }
 candidate+=baseline.slice(cursor);
 s=send(s,{baseSha:sha256(baseline),body:candidate,bodySha:sha256(candidate),edits});rejected(s,/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W3-02 unrelated editChecks.finalAnchor is denied',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'錠','REWRITE'));
 const o=nextOutput(s),p=s.candidate.text.indexOf('扉');o.editChecks[0].finalAnchor=A(s.candidate.text,p,p+1);
 rejected(send(s,o),/EDIT_RECHECK_ANCHOR_DISJOINT/);
});
test('W3-03 outcomeComparison cannot cite unchanged material as improvement',()=>{
 let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'錠','REWRITE'));
 const o=nextOutput(s),p=s.candidate.text.indexOf('扉'),q=s.confirmed.text.indexOf('扉');
 o.outcomeComparison.before=A(s.confirmed.text,q,q+1);o.outcomeComparison.after=A(s.candidate.text,p,p+1);
 rejected(send(s,o),/OUTCOME_COMPARISON_UNRELATED_TO_EDITS/);
});
test('W3-04 legitimate anchored editing with locked phrase remains accepted',()=>{
 let s=editing(lockRequest(),'REWRITE');s=send(s,editOutput(s,0,1,'錠','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK');assert.equal(s.lockedSpans[0].start,s.baseline.text.indexOf('「また明日」'));
 s=send(s,nextOutput(s));assert.equal(s.state,'TITLE_DECISION');
 assert.equal(s.lockedSpans[0].start,s.confirmed.text.indexOf('「また明日」'));
 s=finish(s);assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('W3-05 valid insertion before lock shifts origin; later tampering blocked',()=>{
 const r=lockRequest(),initial=baselineLockedSpans(r),before=r.body,insert='【前置】';
 const after=insert+before,firstEdit=[{source_anchor:A(before,0,0),after:insert}];
 const shifted=advanceLockedSpans(before,after,firstEdit,initial);
 assert.equal(shifted[0].start,initial[0].start+insert.length);
 const offset=shifted[0].start;
 assert.throws(()=>advanceLockedSpans(after,after.slice(0,offset)+'「別の日」'+after.slice(shifted[0].end),[{source_anchor:A(after,offset,shifted[0].end),after:'「別の日」'}],shifted),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W3-06 insertion immediately before or after protected quote is allowed',()=>{
 const r=lockRequest(),original=r.body,spans=baselineLockedSpans(r),l=spans[0];
 for(const p of [l.start,l.end]) {
  const output=original.slice(0,p)+'☆'+original.slice(p);
  const advanced=advanceLockedSpans(original,output,[{source_anchor:A(original,p,p),after:'☆'}],spans);
  assert.equal(output.slice(advanced[0].start,advanced[0].end),l.text);
 }
});
test('W3-07 insertion within protected quotation is denied',()=>{
 const r=lockRequest(),body=r.body,lock=baselineLockedSpans(r)[0],p=lock.start+3;
 const next=body.slice(0,p)+'☆'+body.slice(p);
 assert.throws(()=>advanceLockedSpans(body,next,[{source_anchor:A(body,p,p),after:'☆'}],[lock]),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W3-08 reflow can add linebreaks before a locked quote, preserving provenance',()=>{
 const r=lockRequest(),before=r.body,lock=baselineLockedSpans(r)[0],after=before.slice(0,lock.start)+'\n'+before.slice(lock.start);
 const shifted=rebindLockedSpansAfterReflow(before,after,[lock]);
 assert.equal(shifted[0].start,lock.start+1);assert.equal(after.slice(shifted[0].start,shifted[0].end),lock.text);
});
test('W3-09 reflow that splits locked quote is denied',()=>{
 const r=lockRequest(),before=r.body,lock=baselineLockedSpans(r)[0],pos=lock.start+3,after=before.slice(0,pos)+'\n'+before.slice(pos);
 assert.throws(()=>rebindLockedSpansAfterReflow(before,after,[lock]),/LOCK_REFLOW_CHANGED/);
});
test('W3-10 repeated literal is protected at both original positions',()=>{
 const r=lockRequest();r.body+='\n「また明日」';
 for(const src of r.sources.filter(x=>x.kind==='PW_BODY')) {src.text=r.body;src.sha256=sha256(r.body);}
 const locked=baselineLockedSpans(r);assert.equal(locked.length,2);
 const first=locked[0],body=r.body,after=body.slice(0,first.start)+'「別の挨拶」'+body.slice(first.end);
 assert.throws(()=>advanceLockedSpans(body,after,[{source_anchor:A(body,first.start,first.end),after:'「別の挨拶」'}],locked),/LOCKED_TEXT_ORIGIN_CHANGED/);
});
test('W3-11 CUT without replacement uses boundary-related comparison anchors',()=>{
 let s=editing(request(),'CUT');s=send(s,editOutput(s,0,1,''));
 assert.equal(s.state,'POST_EDIT_RECHECK');
 const o=nextOutput(s);o.editChecks[0].finalAnchor=A(s.candidate.text,0,1);
 s=send(s,o);assert.equal(s.state,'TITLE_DECISION');
});
test('W3-12 unrelated comparison before or after is denied independently',()=>{
 for(const side of ['before','after']){
  let s=editing(request(),'REWRITE');s=send(s,editOutput(s,0,1,'錠','REWRITE'));
  const o=nextOutput(s),text=side==='before'?s.confirmed.text:s.candidate.text;
  const index=text.indexOf('扉');o.outcomeComparison[side]=A(text,index,index+1);
  rejected(send(s,o),/OUTCOME_COMPARISON_UNRELATED_TO_EDITS/);
 }
});
