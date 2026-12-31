// Deterministic protocol driver. Synthetic host attestations; never an LLM or literary-quality evaluator.
import {createEditorSession,resumeEditorSession,ACTION_SCHEMA} from '../src/runtime-engine.js';
import {RUNTIME_VERSION,V28_SHA,REQUIRED_EPISODE_SOURCES} from '../src/program.js';
import {sha256,digest,clone} from '../src/editorial-evidence.js';
export const A=(text,start=0,end=text.length)=>({start,end,quote:text.slice(start,end)});
export const source=(kind,text='既存資料：鍵は机に置く。',id=kind)=>({id,kind,status:'MACHINE_BYTES_PRESENT',text,sha256:sha256(text)});
export function request(mode='OFF',body='鍵を机に置いた。\n「また明日」\n扉は開いたままだった。') {
 const activation={activation_mode:mode,writer_rule:'enabled_layers_only',enabled_layers:mode==='OFF'?[]:['SURFACE_AXIS']};
 const bindingManifest={dynamicOverlay:false,autoInsert:false,profileActivates:false};
 const items=mode==='OFF'?[]:[{id:'SURFACE_AXIS',expectedEffect:'手元の動作と扉の位置で場面を進める。',basis:{sourceId:'V2',anchor:A('既存資料：鍵は机に置く。')}}];
 const text=JSON.stringify({activation,bindingManifest,items});
 const sources=REQUIRED_EPISODE_SOURCES.map(k=>source(k,k==='EP_LAYER'?text:'既存資料：鍵は机に置く。'));
 sources.push(source('PRIOR_EP','昨日、扉を開けておいた。'),source('NEXT_EP','翌日、机の鍵を取った。'));
 return {sourcePolicy:'STRICT_PACK',literaryAutonomyPolicy:'REQUIRED',surfacePolicy:'OFF',displayPolicy:'OFF',secondPassPolicy:'OFF',possibilityPolicy:'OFF',intent:'FINAL_EDIT',episodeId:'SYNTHETIC_001',editorId:'EDITOR_HOST',body,coreToKeep:'鍵を机に置き、扉を閉めない。',sources,layerContract:{source:{sourceId:'EP_LAYER',anchor:A(text)},activation,bindingManifest,items}};
}
export function envelope(s,output) {const a=s.pendingAction;return {schema:ACTION_SCHEMA,runtimeVersion:RUNTIME_VERSION,sessionId:a.sessionId,episodeId:a.episodeId,actionId:a.actionId,actionType:a.actionType,inputSha:a.inputSha,output,outputSha:digest(output)};}
export function send(s,o){return resumeEditorSession(s,envelope(s,o));}
export function scenes(text,layers=[]) {return [{scene_id:'S1',anchor:A(text),event:'鍵を置く既存動作。',causality:'手を離した結果、鍵が机に残る。',role:'既存の引き継ぎ動作を見せる。',characters:['既存人物'],pressure:'扉を閉めない選択。',layers,bridge:'次の訪問へ机の鍵を残す。',aftertaste:'扉の開口が残る。'}];}
export function issue(s,op='CUT',type='INERT') {
 const text=s.pendingAction.payload.body;const src=s.sources.find(x=>x.kind==='V2')??s.sources[0];
 return {issue_id:'I1',episode_id:s.request.episodeId,scene_ids:['S1'],source:{sourceId:src.id,anchor:A(src.text)},baseline_anchor:A(s.baseline.text),final_anchor:A(text),expected_effect:'既存の動作で止める。',observed_effect:'動作後の説明が重なる。',issue_type:type,severity:'MAJOR',operation:op,edit_ids:[],deletion_cost:'因果と台詞は保持する。',regression_check:'鍵と扉の動作を再確認する。',review_status:'HOST_ATTESTED',disposition:'OPEN'};
}
export function auditOutput(s,{decision='KEEP',issues=null,post=false}={}) {
 const text=s.pendingAction.payload.body;
 const existing=issues??clone(s.issueLedger??[]).map(i=>({...i,disposition:'RESOLVED',final_anchor:A(text),regression_check:'変更後の全文で既存動作を確認した。'}));
 const out={bodySha:sha256(text),issues:existing,goalCoverage:s.designGoals.map(g=>({id:g.id,verdict:'ACHIEVED',observedReaderEffect:'鍵と扉の位置から読者が関係を推測できる。',reason:'鍵を置く場面と扉を維持した既存結果が見える。',actual:A(text),issueIds:[]})),sourceCoverage:s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT').map(x=>({sourceId:x.id,source:{sourceId:x.id,anchor:A(x.text)},verdict:'CHECKED',actual:A(text),reason:'提示された資料の範囲で動作と禁止線を比較した。'})),layerCoverage:(s.layer?.items??[]).map(x=>({id:x.id,expectedEffect:x.expectedEffect,verdict:'SATISFIED',actual:A(text),reason:'鍵を置く動作と開いた扉が圧を運び、感情を説明していない。'})),bodyFacts:[{actual:A(text),source:{sourceId:s.sources[0].id,anchor:A(s.sources[0].text)},verdict:s.sources[0].kind==='PW_BODY'?'INTERNAL_ONLY':'SUPPORTED',reason:'既存の鍵の配置と扉の状態だけを使用する。'}],checks:Object.fromEntries(s.pendingAction.skills.filter(x=>['CONTRADICTION_AUDIT','CHARACTER_VOICE_AUDIT','INERTIA_AUDIT','PROSE_MOTION_AUDIT','CONTINUITY_AUDIT'].includes(x)).map(k=>[k,{status:'CHECKED',actual:A(text),reason:'全文を既存資料の範囲で照合した。'}])),decision,proseMotion:{verdict:'INTENTIONAL',reason:'Synthetic fixture: punctuation and movement are assessed by host; not a literary proof.',actual:A(text),issueIds:[]}};
 if(s.v28Plan)out.v28Review={planSha:s.v28Plan.sha256,bodySha:sha256(text),items:s.v28Plan.axes.map(x=>({field:x.field,verdict:'SATISFIED',reason:'Synthetic host attests this v28 prose effect from the current text; not a quality proof.',actual:A(text)}))};
 out.conditionCoverage=s.requirements.map(q=>({id:q.id,expectedEffect:q.expectedEffect,actual:A(text),observedEffect:'提示された既存動作と禁止線を確認する。',verdict:'SATISFIED'}));
 if(decision==='EDIT')out.plan={issueIds:existing.map(i=>i.issue_id),reason:'既存動作を変えずに説明を除く。'};
 if(post&&s.candidate){out.outcomeComparison={previousSha:s.confirmed.sha256,baselineSha:s.baseline.sha256,candidateSha:s.candidate.sha256,againstPrevious:'IMPROVED',againstBaseline:'IMPROVED',designGain:'不必要な説明を減らした。',costs:'削除した説明の独立した明示性を失う。',preservedStrengths:'鍵と扉の位置関係を守る。',reason:'Synthetic protocol verdict, not literary proof.',before:A(s.confirmed.text),after:A(text),goalIds:s.designGoals.map(g=>g.id),alternatives:[{strategy:'KEEP',tradeoff:'冗長性が残るため今回は採用しない。'}],acceptedLosses:[]};for(const i of out.issues)i.edit_ids=[...new Set([...i.edit_ids,...(s.candidate?.edits??[]).filter(e=>e.issueId===i.issue_id).map(e=>e.edit_id)])];out.scenes=scenes(text,(s.layer?.items??[]).map(x=>x.id));out.editChecks=(s.candidate?.edits??[]).map(e=>({edit_id:e.edit_id,classification:'IMPROVED',heat:'PRESERVED',causality:'PRESERVED',voice:'PRESERVED',layerEffects:'PRESERVED',continuity:'PRESERVED',readerInference:'PRESERVED',reason:'因果・声・熱を既存の動作に残した。',finalAnchor:A(text)}));}
 if(post&&!s.candidate)out.scenes=scenes(text,(s.layer?.items??[]).map(x=>x.id));
 return out;
}
export function nextOutput(s) {
 const a=s.pendingAction,t=a.payload.body;
 switch(a.actionType) {
  case 'SOURCE_PRECHECK':return {bodySha:s.baseline.sha256,bodyRead:true,v28ReadSha:V28_SHA,designGoals:s.route==='FINAL_EDIT'&&s.sourceScope!=='MANUSCRIPT_ONLY'?[{id:'G_CORE',priority:'CORE',source:{sourceId:'READY',anchor:A(s.sources.find(x=>x.kind==='READY').text)},objective:'鍵を机に置いて扉の状態を残す。',readerEffect:'読者に引き継ぎを感じさせる。',successSignal:'行為が残り、説明で締めくくらない。',reason:'既存動作の構造から抽出した試験目標。'}]:[],requirements:s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT'&&!['PW_BODY','V28_RUNTIME','OPTIONAL_SAMPLE','LEGACY_REFERENCE','INDEPENDENT_REVIEW','EP_LAYER'].includes(x.kind)).map(x=>({id:'REQ_'+x.id,source:{sourceId:x.id,anchor:A(x.text)},expectedEffect:'既存資料の動作と禁止条件を保持する。'})).concat((s.layer?.items??[]).map(x=>({id:'LAYER_REQ_'+x.id,source:{sourceId:'EP_LAYER',anchor:A(s.sources.find(y=>y.kind==='EP_LAYER').text)},expectedEffect:x.expectedEffect,scope:'PROSE_EFFECT',layerItemId:x.id}))),reads:s.sources.filter(x=>x.status==='MACHINE_BYTES_PRESENT').map(x=>({sourceId:x.id,sha256:x.sha256,start:0,end:x.text.length,status:'HOST_ATTESTED_READ',note:'Synthetic protocol fixture; no semantic quality certification.'})),conflicts:[]};
  case 'WHOLE_TEXT_SCENE_MAP':return {bodySha:sha256(t),scenes:scenes(t,(s.layer?.items??[]).map(x=>x.id)),...(s.v28Policy?.mode==='ON'&&!s.layer?{v28ProsePlan:{bodySha:sha256(t),v28Sha:V28_SHA,mode:'MANUSCRIPT_GROUNDED',reason:'Synthetic: manuscript anchors drive selection, never a synthetic episode pack.',axes:['SURFACE_AXIS','PRESSURE_AXIS','ROUTING_AXIS'].map(field=>({field,expectedEffect:'The host selects a v28 prose motion from the received body.',reason:'Synthetic fixture based solely on body, without source fact authority.',actual:A(t)}))}}:{})};
  case 'ISSUE_AND_EFFECT_AUDIT':return auditOutput(s);
  case 'POST_EDIT_RECHECK':return auditOutput(s,{post:true});
  case 'SURFACE_JUDGMENT':return {bodySha:sha256(t),assignmentSha:a.payload.assignmentSha,decisions:a.payload.assignment.windows.flatMap(w=>a.payload.assignment.axes.map(axis=>({windowId:w.id,windowSha:w.sha256,axis,verdict:'KEEP',actual:A(t,w.anchor.start,Math.min(w.anchor.end,w.anchor.start+Math.min(60,w.anchor.end-w.anchor.start))),reason:'Synthetic fixture: purposefully kept this prose to exercise evidence contracts, not certify literary quality.',alternative:'Synthetic alternative: move the pause or choose a different sentence stop after host review.',comparison:'Synthetic fixture compares retention against an alternate visible cadence.'})))};
  case 'DISPLAY_STYLE_AUDIT':{const a=s.pendingAction.payload.assignment;return {bodySha:sha256(t),profileId:a.profileId,assignmentSha:s.pendingAction.payload.assignmentSha,verdict:a.diagnostics.flags.length?'REBUILD':'PASS',reason:'Synthetic fixture: reviewed the same house style in every window; not a literary quality guarantee.',windows:a.windows.map(w=>({id:w.id,windowSha:w.sha256,actual:A(t,w.anchor.start,Math.min(w.anchor.end,w.anchor.start+20)),verdict:a.diagnostics.flags.length?'REBUILD':'KEEP',reason:'Synthetic shared paragraph, dialogue and pause review for this window.',alternative:'Reflow meaning-units differently and compare the resulting reading rhythm.'}))};}
  case 'TITLE_DECISION':return {bodySha:sha256(t),selectedTitle:s.request.fixedTitle??'机の鍵',reason:'既存の物に基づく。',candidates:[{title:s.request.fixedTitle??'机の鍵',reason:'鍵の配置に基づく。',newFact:false,actual:A(t)}]};
  case 'VISUAL_REFLOW':return {baseSha:sha256(t),body:t,bodySha:sha256(t)};
  case 'POST_REFLOW_EVIDENCE_REBIND':return auditOutput(s,{post:true});
  case 'INDEPENDENT_REVIEW_BOUNDARY':return s.route==='FINAL_EDIT'?{...(s.literaryAutonomyPolicy==='REQUIRED'?{literaryAutonomy:syntheticAutonomy(s)}:{}),...(s.possibility?.enabled?{possibilityFinalReview:{mapSha:s.possibility.map.sha256,firstPassBodySha:s.possibility.map.bodySha,finalBodySha:sha256(t),optionReviews:s.possibility.map.options.map(p=>({id:p.id,disposition:p.id===s.possibility.selection.chosenPathId?'USED':'UNTESTED',gain:'Synthetic candidate would preserve an aspect of the text.',loss:'Synthetic candidate could weaken the original voice.',reason:'Fixture only: model quality is not tested.'})),finalChoiceId:s.possibility.selection.chosenPathId,finalReason:'Synthetic host comparison of current text and known alternatives.',remainingRisks:'Literary quality not verified.',unresolvedMeaningfulIssue:false,actual:A(t)}}:{}),mode:'EDITOR_FINAL_JUDGMENT',bodySha:sha256(t),verdict:'PASS',reason:'Synthetic host explicitly makes the final editorial call.',designFit:'Synthetic target is retained.',novelQuality:'Synthetic host attests this is a functioning minimal example, not real fiction-quality proof.',remainingRisk:'Synthetic examples cannot establish actual literary quality.',baselineSha:s.baseline.sha256,finalSha:sha256(t),goalIds:s.designGoals.map(g=>g.id),contradictionAudit:'NO_DETECTED_UNRESOLVED',driftAudit:'NO_DETECTED_UNRESOLVED',actual:A(t)}:{mode:'SELF_RECHECK',bodySha:sha256(t),reason:'Synthetic self-recheck only.',actual:A(t)};
  case 'FINAL_TERMINAL_AUDIT':return {bodySha:a.payload.finalBodySha,artifactSha:a.payload.artifactSha,reportSha:a.payload.reportSha,residue:[],nextAction:'候補を施主へ検収依頼。',preservedCore:s.request.coreToKeep??null};
  case 'CONSULT':return {answer:'相談のみ。編集は開始していません。'};
  default:throw Error('NO_SYNTHETIC_OUTPUT_FOR:'+a.actionType);
 }
}
export function until(s,type) {for(let n=0;n<30&&s.pendingAction&&s.pendingAction.actionType!==type;n++)s=send(s,nextOutput(s));return s;}
export function finish(s){return until(s,'__TERMINAL__');}
export function editing(r=request(),op='CUT') {let s=until(createEditorSession(r),'ISSUE_AND_EFFECT_AUDIT');s=send(s,auditOutput(s,{decision:'EDIT',issues:[issue(s,op)]}));return s;}
export function editOutput(s,start,end,after,op='CUT') {
 const before=s.pendingAction.payload.body;const output=before.slice(0,start)+after+before.slice(end);const src=s.sources.find(x=>x.kind==='V2')??s.sources[0];
 return {baseSha:sha256(before),body:output,bodySha:sha256(output),edits:[{edit_id:'E'+s.iteration,op,issueId:'I1',source_anchor:A(before,start,end),before:before.slice(start,end),after,final_anchor:A(output,start,start+after.length),issue_type:'INERT',expected_effect:'既存動作で閉じる。',impact_scope:'本文の該当段落と前後。',deletion_cost:'因果と台詞は保持。',reason:'既存動作の重複説明を取る。',factStatus:'EXISTING_MATERIAL_ONLY',authority:{sourceId:src.id,anchor:A(src.text)}}]};
}

// Host-authored synthetic fixture: check routing only, not prose quality.
export function syntheticAutonomy(s){
 const t=s.pendingAction.payload.body,changed=s.confirmed.sha256!==s.baseline.sha256;
 const method=changed?'LOCAL':'KEEP';
 const kind=['USER_LOCK','WORK_PROFILE','WORLD_AXIS','CHARACTER','BAND','READY','V2','CROSSCHECK','FROZEN'];
 const canon=s.sourceScope==='MANUSCRIPT_ONLY'?
  {verdict:'NO_EXTERNAL_CANON_VERIFICATION',reason:'Synthetic fixture has no external work canon.',checkedSources:[]}:
  {verdict:'WITHIN_RECEIVED_CANON',reason:'Synthetic host attestation of provided constraints; not a semantic proof.',checkedSources:[{sourceId:s.sources.find(z=>kind.includes(z.kind)).id,anchor:A(s.sources.find(z=>kind.includes(z.kind)).text)}]};
 const challengerMethod=method==='RECOMPOSE'?'FULL_REWRITE':'RECOMPOSE';
 const trialText='SYNTHETIC_CHALLENGER_TRIAL\n'+t;
 const alternatives=['KEEP','LOCAL','RECOMPOSE','FULL_REWRITE'].map(x=>({method:x,evidenceLevel:x===challengerMethod?'EXCERPT_TRIAL':'REASONED_UNTESTED',
   potentialGain:'A plausible reader gain for '+x,riskOrLoss:'Could lose the compact original.',
   decisionReason:'Synthetic fixture records a deliberate selection without literary-quality certification.',actual:A(t),
   ...(x===challengerMethod?{trialText,trialSha:sha256(trialText),trialBase:'BASELINE',trialBaseSha:s.baseline.sha256,trialAnchor:A(s.baseline.text,0,Math.min(12,s.baseline.text.length))}:{})}));
 return {baselineSha:s.baseline.sha256,bodySha:sha256(t),sourceScope:s.sourceScope,selectedMethod:method,
  reason:'Synthetic fixture selected the method after alternatives; not an aesthetic certification.',
  readerGain:'A physical action remains legible in the synthetic scene.',
  acceptedCost:'Synthetic fixture does not establish real reader preference.',actual:A(t),alternatives,
  maximumValueResponsibility:{aim:'Synthetic maximum-value target for protocol testing.',challengerMethod,challengerEvidenceLevel:'EXCERPT_TRIAL',challengerSha:sha256(trialText),
   challengerResult:'WORSE',challengerDisposition:'REJECTED',whyFinalBest:'The selected fixture result is the strongest supported choice within this synthetic test.',
   riskTreatment:'REJECTED_FOR_CONCRETE_WORK_LOSS',riskReason:'The challenger removes the concrete continuity of the fixture text.',
   failureSignal:'A real reader could prefer the challenger; this fixture cannot decide that.'},
  goalMethods:s.designGoals.map(g=>({goalId:g.id,treatment:'RETAIN_MEANS',existingMeans:'A physical action and continuing open door.',
    chosenMeans:'The same verified text and grounded host decision.',reason:'Synthetic goal remains in source-grounded audit.',actual:A(t)})),canon};
}
