import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,editorReport} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request,until,send,nextOutput,editing,editOutput,auditOutput,A} from './helpers.js';
const newRequest=()=>{const r=request();delete r.literaryAutonomyPolicy;return r;};
const atReview=r=>until(createEditorSession(r),'INDEPENDENT_REVIEW_BOUNDARY');
const validity=s=>assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
test('LIT01 new FINAL_EDIT enables literary autonomy, non-FINAL_EDIT does not',()=>{
 const s=createEditorSession(newRequest());assert.equal(s.literaryAutonomyPolicy,'REQUIRED');
 assert.equal(s.pendingAction.payload.literaryAutonomyDecision.policy,'REQUIRED');
 assert.equal(createEditorSession({intent:'BOOT'}).state,'WAIT_FOR_RECEIVABLE_TEXT');
 validity(s);
});
test('LIT02 KEEP is a valid independent choice, without a fictitious edit, with report evidence',()=>{
 let s=atReview(newRequest());assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY',s.reason);
 s=send(s,nextOutput(s));assert.equal(s.state,'FINAL_TERMINAL_AUDIT',s.reason);
 validity(s);s=send(s,nextOutput(s));validity(s);
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);
 assert.equal(editorReport(s).literaryAutonomy.selectedMethod,'KEEP');
 assert.equal(editorReport(s).literaryAutonomy.maximumValueResponsibility.challengerMethod,'RECOMPOSE');
 assert.equal(editorReport(s).literaryAutonomy.validation,'HOST_ATTESTED_GROUNDED_NOT_LITERARY_PROOF');
});
test('LIT03 missing literary autonomy evidence cannot produce PASS',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);delete o.literaryAutonomy;
 const out=send(s,o);assert.equal(out.state,'STOP_EVIDENCE');assert.equal(out.reason,'LITERARY_AUTONOMY_REVIEW_REQUIRED');validity(out);
});
test('LIT04 stale final SHA is refused',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);o.literaryAutonomy.bodySha='0'.repeat(64);
 const out=send(s,o);assert.equal(out.reason,'LITERARY_AUTONOMY_BODY_BINDING');validity(out);
});
test('LIT05 missing RECOMPOSE exploration is refused; no fake diversity',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);o.literaryAutonomy.alternatives=o.literaryAutonomy.alternatives.filter(x=>x.method!=='RECOMPOSE');
 const out=send(s,o);assert.equal(out.reason,'LITERARY_AUTONOMY_METHOD_COVERAGE');validity(out);
});
test('LIT06 fake selected RECOMPOSE without verified edits cannot pass',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);o.literaryAutonomy.selectedMethod='RECOMPOSE';
 const out=send(s,o);assert.equal(out.reason,'LITERARY_AUTONOMY_UNBACKED_CHANGE');validity(out);
});
test('LIT07 host demand to alter canonical fact requires DESIGN_RETURN, not PASS',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);
 o.literaryAutonomy.canon={...o.literaryAutonomy.canon,verdict:'DESIGN_RETURN_REQUIRED',
  changeRequested:'人物経歴の正本を変えなければ成立しない',impact:'前話の確定因果にも影響する'};
 const out=send(s,o);assert.equal(out.state,'HOLD_DESIGN_RETURN');assert.equal(out.reason,'LITERARY_AUTONOMY_DESIGN_RETURN');validity(out);
});
test('LIT08 external canon unverified is HOLD, not accidental canonical PASS',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);o.literaryAutonomy.canon.verdict='UNVERIFIED';
 const out=send(s,o);assert.equal(out.state,'HOLD_EDITOR_REVIEW');assert.equal(out.reason,'LITERARY_AUTONOMY_CANON_UNVERIFIED');validity(out);
});
test('LIT09 cannot fake a full-variant comparison using an untested assertion',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);o.literaryAutonomy.alternatives[1].evidenceLevel='FULL_VARIANT';
 const out=send(s,o);assert.equal(out.reason,'LITERARY_AUTONOMY_UNVERIFIED_FULL_VARIANT');validity(out);
});
test('LIT10 manuscript-only defaults to honest unknown external canon, while still choosing KEEP',()=>{
 const r={intent:'FINAL_EDIT',episodeId:'SOLO_90',body:'店の灯りを消した。',secondPassPolicy:'OFF',possibilityPolicy:'OFF',surfacePolicy:'OFF',displayPolicy:'OFF'};
 let s=atReview(r);assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY',s.reason);s=send(s,nextOutput(s));
 assert.equal(s.state,'FINAL_TERMINAL_AUDIT',s.reason);s=send(s,nextOutput(s));
 assert.equal(s.state,'SUCCESS_RUNTIME');assert.equal(editorReport(s).literaryAutonomy.canon.verdict,'NO_EXTERNAL_CANON_VERIFICATION');validity(s);
});
test('LIT11 actual local edit can PASS with explicit tradeoffs, not a fake KEEP',()=>{
 const r=newRequest();r.surfacePolicy='OFF';r.displayPolicy='OFF';r.secondPassPolicy='OFF';r.possibilityPolicy='OFF';
 let s=editing(r,'REWRITE');const t=s.pendingAction.payload.body;const start=t.indexOf('また明日');
 s=send(s,editOutput(s,start,start+4,'また今度','REWRITE'));
 assert.equal(s.state,'POST_EDIT_RECHECK',s.reason);s=send(s,auditOutput(s,{post:true}));
 assert.equal(s.state,'TITLE_DECISION',s.reason);s=until(s,'INDEPENDENT_REVIEW_BOUNDARY');
 assert.equal(s.state,'INDEPENDENT_REVIEW_BOUNDARY',s.reason);
 const o=nextOutput(s);assert.equal(o.literaryAutonomy.selectedMethod,'LOCAL');
 s=send(s,o);assert.equal(s.state,'FINAL_TERMINAL_AUDIT',s.reason);
 s=send(s,nextOutput(s));assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);validity(s);
});
test('LIT12 v002.12 rejects disabling the base literary responsibility policy',()=>{
 const r=request();r.literaryAutonomyPolicy='OFF';
 const s=createEditorSession(r);assert.equal(s.state,'STOP_EVIDENCE');
 assert.equal(s.reason,'LITERARY_AUTONOMY_POLICY_REQUIRED_IN_V002_12');validity(s);
});

test('LIT13 missing maximum-value responsibility cannot pass',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);delete o.literaryAutonomy.maximumValueResponsibility;
 const out=send(s,o);assert.equal(out.reason,'MAXIMUM_VALUE_RESPONSIBILITY_REQUIRED');validity(out);
});

test('LIT14 a reasoned-only alternative cannot stand in for a real challenger trial',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);
 const challenger=o.literaryAutonomy.alternatives.find(x=>x.method===o.literaryAutonomy.maximumValueResponsibility.challengerMethod);
 challenger.evidenceLevel='REASONED_UNTESTED';delete challenger.trialText;delete challenger.trialSha;
 const out=send(s,o);assert.equal(out.reason,'MAXIMUM_VALUE_CHALLENGER_NOT_FOUND');validity(out);
});


test('LIT15 an explicitly accepted soft literary loss can be retained for a stronger net result',()=>{
 const r=newRequest();r.surfacePolicy='OFF';r.displayPolicy='OFF';r.secondPassPolicy='OFF';r.possibilityPolicy='OFF';
 let s=editing(r,'REWRITE');const t=s.pendingAction.payload.body;const start=t.indexOf('また明日');
 s=send(s,editOutput(s,start,start+4,'また今度','REWRITE'));
 const out=auditOutput(s,{post:true});out.editChecks[0].voice='LOST';out.editChecks[0].heat='LOST';out.editChecks[0].classification='DEGRADED';
 const edit=s.candidate.edits[0];
 out.outcomeComparison.acceptedLosses=[
  {editId:edit.edit_id,dimension:'voice',status:'LOST',before:A(s.confirmed.text,edit.source_anchor.start,edit.source_anchor.end),after:A(s.candidate.text,edit.final_anchor.start,edit.final_anchor.end),loss:'元の台詞の親しさが弱まる。',acceptedBecause:'今回の場面では人物の距離を広げる判断を優先した。',compensatingGain:'会話の余韻と次の場面への緊張が増す。'},
  {editId:edit.edit_id,dimension:'heat',status:'LOST',before:A(s.confirmed.text,edit.source_anchor.start,edit.source_anchor.end),after:A(s.candidate.text,edit.final_anchor.start,edit.final_anchor.end),loss:'元の台詞の温度が下がる。',acceptedBecause:'感情を直接出さずに距離を見せる方を選んだ。',compensatingGain:'読者が関係の変化を推測できる余地が増す。'}
 ];
 s=send(s,out);assert.equal(s.branches[0].status,'CONFIRMED');assert.equal(s.confirmed.sha256,s.branches[0].sha256);validity(s);
});

test('LIT16 an accepted-loss record cannot trade away causality or continuity',()=>{
 const r=newRequest();r.surfacePolicy='OFF';r.displayPolicy='OFF';r.secondPassPolicy='OFF';r.possibilityPolicy='OFF';
 let s=editing(r,'REWRITE');const t=s.pendingAction.payload.body;const start=t.indexOf('また明日');
 s=send(s,editOutput(s,start,start+4,'また今度','REWRITE'));
 const out=auditOutput(s,{post:true});out.editChecks[0].causality='LOST';
 const edit=s.candidate.edits[0];
 out.outcomeComparison.acceptedLosses=[{editId:edit.edit_id,dimension:'causality',status:'LOST',before:A(s.confirmed.text,edit.source_anchor.start,edit.source_anchor.end),after:A(s.candidate.text,edit.final_anchor.start,edit.final_anchor.end),loss:'因果が変わる。',acceptedBecause:'試験上の記述。',compensatingGain:'試験上の利得。'}];
 s=send(s,out);assert.equal(s.state,'STOP_EVIDENCE');assert.equal(s.reason,'ACCEPTED_LOSS_RECORD_INVALID');validity(s);
});


test('LIT17 non-FINAL_EDIT routes are not forced into literary autonomy',()=>{
 const s=createEditorSession({intent:'BOOT',literaryAutonomyPolicy:'OFF'});
 assert.equal(s.state,'WAIT_FOR_RECEIVABLE_TEXT');assert.equal(s.literaryAutonomyPolicy,'OFF');validity(s);
});


test('LIT18 risk alone is not an allowed editorial veto',()=>{
 const s=atReview(newRequest());const o=nextOutput(s);
 o.literaryAutonomy.maximumValueResponsibility.riskTreatment='TOO_RISKY';
 const out=send(s,o);assert.equal(out.reason,'MAXIMUM_VALUE_RISK_TREATMENT_INVALID');validity(out);
});
