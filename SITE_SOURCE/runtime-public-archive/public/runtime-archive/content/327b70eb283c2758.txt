// Host-authored literary autonomy decision gate. No automatic prose ranking.
// Delineate artistic means from canonical facts and validate actual evidence.
import {need,hasText,anchor,sha256,digest,sourceRef} from './editorial-evidence.js';

export const AUTONOMY_METHODS=Object.freeze(['KEEP','LOCAL','RECOMPOSE','FULL_REWRITE']);
export const AUTONOMY_REQUIRED_LENSES=Object.freeze(['KEEP','LOCAL','RECOMPOSE']);

export function checkLiteraryAutonomy(s,o){
 const a=o?.literaryAutonomy;
 need(a&&typeof a==='object'&&!Array.isArray(a),'LITERARY_AUTONOMY_REVIEW_REQUIRED');
 const final=s.confirmed.text;
 need(a.bodySha===sha256(final)&&a.baselineSha===s.baseline.sha256,'LITERARY_AUTONOMY_BODY_BINDING');
 need(a.sourceScope===s.sourceScope,'LITERARY_AUTONOMY_SOURCE_SCOPE_MISMATCH');
 need(AUTONOMY_METHODS.includes(a.selectedMethod)&&hasText(a.reason)&&hasText(a.readerGain)&&hasText(a.acceptedCost),
  'LITERARY_AUTONOMY_CHOICE_REQUIRED');
 anchor(final,a.actual);
 const accepted=s.branches.filter(b=>b.status==='CONFIRMED');
 const changed=sha256(final)!==s.baseline.sha256;
 if(a.selectedMethod==='KEEP')need(!changed,'LITERARY_AUTONOMY_FALSE_KEEP');
 if(a.selectedMethod!=='KEEP'){
  const layoutOnly=s.reflowOriginSha===s.baseline.sha256&&s.reflowOriginSha!==sha256(final)&&
   s.reflowEvidence?.afterSha===sha256(final)&&s.reflowEvidence?.charactersPreserved===true;
  need(changed&&(accepted.length>0||(a.selectedMethod==='LOCAL'&&layoutOnly)),
   'LITERARY_AUTONOMY_UNBACKED_CHANGE');
 }
 if(['RECOMPOSE','FULL_REWRITE'].includes(a.selectedMethod)){
  need(accepted.some(b=>b.edits?.some(e=>['MOVE','MERGE','REWRITE'].includes(e.op))),
   'LITERARY_AUTONOMY_UNBACKED_RECOMPOSITION');
 }
 need(Array.isArray(a.alternatives)&&a.alternatives.length>=3,'LITERARY_AUTONOMY_ALTERNATIVES_REQUIRED');
 const seen=new Set();
 for(const x of a.alternatives){
  need(x&&AUTONOMY_METHODS.includes(x.method)&&!seen.has(x.method)&&hasText(x.potentialGain)&&
   hasText(x.riskOrLoss)&&hasText(x.decisionReason),'LITERARY_AUTONOMY_ALTERNATIVE_INVALID');
  need(['FULL_VARIANT','EXCERPT_TRIAL','REASONED_UNTESTED'].includes(x.evidenceLevel),
   'LITERARY_AUTONOMY_ALTERNATIVE_EVIDENCE_LEVEL');
  seen.add(x.method);anchor(final,x.actual);
  if(x.evidenceLevel==='FULL_VARIANT'){
   need(hasText(x.variantText)&&x.variantSha===sha256(x.variantText)&&
    [s.baseline.sha256,sha256(final)].includes(x.variantBaseSha),
    'LITERARY_AUTONOMY_UNVERIFIED_FULL_VARIANT');
   const variantBase=x.variantBaseSha===s.baseline.sha256?s.baseline.text:final;
   need(x.variantText!==variantBase&&x.variantText!==final,'LITERARY_AUTONOMY_NOOP_VARIANT');
  }
  if(x.evidenceLevel==='EXCERPT_TRIAL'){
   need(hasText(x.trialText)&&x.trialSha===sha256(x.trialText)&&
    ['BASELINE','CURRENT'].includes(x.trialBase)&&
    x.trialBaseSha===(x.trialBase==='BASELINE'?s.baseline.sha256:sha256(final)),
    'LITERARY_AUTONOMY_UNVERIFIED_EXCERPT_TRIAL');
   anchor(x.trialBase==='BASELINE'?s.baseline.text:final,x.trialAnchor);
   need(x.trialText!==x.trialAnchor.quote,'LITERARY_AUTONOMY_NOOP_TRIAL');
  }
 }
 need(AUTONOMY_REQUIRED_LENSES.every(m=>seen.has(m))&&seen.has(a.selectedMethod),
  'LITERARY_AUTONOMY_METHOD_COVERAGE');
 const mv=a.maximumValueResponsibility;
 need(mv&&typeof mv==='object'&&!Array.isArray(mv)&&hasText(mv.aim)&&
  AUTONOMY_METHODS.includes(mv.challengerMethod)&&mv.challengerMethod!=='KEEP'&&
  mv.challengerMethod!==a.selectedMethod&&
  ['FULL_VARIANT','EXCERPT_TRIAL'].includes(mv.challengerEvidenceLevel)&&
  ['BETTER','WORSE','MIXED'].includes(mv.challengerResult)&&
  ['ADOPTED','PARTIALLY_ADOPTED','REJECTED'].includes(mv.challengerDisposition)&&
  hasText(mv.whyFinalBest)&&hasText(mv.riskReason)&&hasText(mv.failureSignal),
  'MAXIMUM_VALUE_RESPONSIBILITY_REQUIRED');
 need(['ACCEPTED_AND_EVALUATED','REJECTED_FOR_CONCRETE_WORK_LOSS'].includes(mv.riskTreatment),
  'MAXIMUM_VALUE_RISK_TREATMENT_INVALID');
 const challenger=a.alternatives.find(x=>x.method===mv.challengerMethod&&x.evidenceLevel===mv.challengerEvidenceLevel);
 need(challenger,'MAXIMUM_VALUE_CHALLENGER_NOT_FOUND');
 const challengerText=mv.challengerEvidenceLevel==='FULL_VARIANT'?challenger.variantText:challenger.trialText;
 const challengerSha=mv.challengerEvidenceLevel==='FULL_VARIANT'?challenger.variantSha:challenger.trialSha;
 need(hasText(challengerText)&&challengerSha===sha256(challengerText)&&mv.challengerSha===challengerSha&&challengerText!==final,
  'MAXIMUM_VALUE_CHALLENGER_TRIAL_INVALID');
 need(Array.isArray(a.goalMethods)&&a.goalMethods.length===s.designGoals.length,
  'LITERARY_AUTONOMY_GOAL_COVERAGE');
 const goals=new Set(),known=new Set(s.designGoals.map(g=>g.id));
 for(const x of a.goalMethods){
  need(x&&known.has(x.goalId)&&!goals.has(x.goalId)&&
   ['RETAIN_MEANS','REPLACE_MEANS'].includes(x.treatment)&&hasText(x.existingMeans)&&
   hasText(x.chosenMeans)&&hasText(x.reason),'LITERARY_AUTONOMY_GOAL_METHOD_INVALID');
  goals.add(x.goalId);anchor(final,x.actual);
  const goal=s.lastAudit?.goalCoverage?.find(g=>g.id===x.goalId);
  need(goal?.verdict==='ACHIEVED','LITERARY_AUTONOMY_GOAL_NOT_ACHIEVED','HOLD_EDITOR_REVIEW');
 }
 need(a.canon&&typeof a.canon==='object'&&hasText(a.canon.reason),
  'LITERARY_AUTONOMY_CANON_JUDGMENT_REQUIRED');
 if(s.sourceScope==='MANUSCRIPT_ONLY'){
  need(a.canon.verdict==='NO_EXTERNAL_CANON_VERIFICATION'&&
   Array.isArray(a.canon.checkedSources)&&a.canon.checkedSources.length===0,
   'LITERARY_AUTONOMY_FALSE_EXTERNAL_CANON');
 }else{
  need(['WITHIN_RECEIVED_CANON','DESIGN_RETURN_REQUIRED','UNVERIFIED'].includes(a.canon.verdict),
   'LITERARY_AUTONOMY_CANON_VERDICT_INVALID');
  need(Array.isArray(a.canon.checkedSources)&&a.canon.checkedSources.length>0,
   'LITERARY_AUTONOMY_CANON_EVIDENCE_REQUIRED');
  for(const x of a.canon.checkedSources){
   const src=sourceRef(s,x);
   need(['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN'].includes(src.kind),
    'LITERARY_AUTONOMY_NONCANON_SOURCE');
  }
  if(a.canon.verdict==='DESIGN_RETURN_REQUIRED'){
   need(hasText(a.canon.changeRequested)&&hasText(a.canon.impact),
    'LITERARY_AUTONOMY_DESIGN_RETURN_DETAILS');
   need(false,'LITERARY_AUTONOMY_DESIGN_RETURN','HOLD_DESIGN_RETURN');
  }
  need(a.canon.verdict==='WITHIN_RECEIVED_CANON','LITERARY_AUTONOMY_CANON_UNVERIFIED','HOLD_EDITOR_REVIEW');
 }
 const record={schema:'TS90_LITERARY_AUTONOMY_v001',baselineSha:a.baselineSha,
  bodySha:a.bodySha,sourceScope:a.sourceScope,selectedMethod:a.selectedMethod,
  reason:a.reason,readerGain:a.readerGain,acceptedCost:a.acceptedCost,
  actual:a.actual,alternatives:a.alternatives,maximumValueResponsibility:a.maximumValueResponsibility,goalMethods:a.goalMethods,canon:a.canon,
  validation:'HOST_ATTESTED_GROUNDED_NOT_LITERARY_PROOF'};
 record.sha256=digest(record);
 return record;
}
