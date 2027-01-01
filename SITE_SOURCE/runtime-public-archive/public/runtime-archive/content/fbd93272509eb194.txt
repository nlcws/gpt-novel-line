import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession,makeEditorJournal,restoreEditorJournal,advanceEditorJournal} from '../src/runtime-engine.js';
import {makeHostPacket,compileHostOutput,submitHostPacket,createWorkbenchJournal,openWorkbenchJournal,HOST_SUBMISSION_SCHEMA} from '../src/host-workbench.js';
import {buildNativeLayerContract,sha256,digest,clone,localV28} from '../src/editorial-evidence.js';
import {V28_SHA} from '../src/program.js';
import {SECOND_PASS_METHODS} from '../src/second-pass-selector.js';
import {A,request,source,nextOutput,auditOutput,send,editing,until,finish} from './helpers.js';

const sub=(j,o)=>({schema:HOST_SUBMISSION_SCHEMA,packetToken:makeHostPacket(j).packet.packetToken,output:o});
const man=body=>({intent:'FINAL_EDIT',episodeId:'SYNTHETIC_MANUSCRIPT',body});
const explicitRef=(scope,quote,extra={})=>({$anchor:{scope,quote,...extra}});
function workStep(j,output){return submitHostPacket(j,sub(j,output));}
function fixtureOutput(s){
 const text=s.confirmed?.text??'';
 if(s.state==='SECOND_PASS_POSSIBILITY_MAP'){const options=['KEEP','LOCAL','RESTRUCTURE'].map((mode,i)=>({id:'OPTION_'+i,mode,feasibility:'VIABLE',reason:'Synthetic option '+i,readerEffect:'Synthetic reader effect',lossRisk:'Synthetic risk',evidence:[{scope:'CURRENT',anchor:A(text,0,Math.min(8,text.length))}]}));return {options,comparisons:options.map(x=>({id:x.id,gain:'Synthetic gain',cost:'Synthetic cost',whyNotOrWhy:'Synthetic comparison'})),preferredId:'OPTION_0',preferenceReason:'Synthetic choice',uncertainty:'RESOLVED',frozen:true};}
 if(s.state==='SECOND_PASS_SELECT')return {assessments:Object.entries(SECOND_PASS_METHODS).map(([method,x])=>({method,signal:x.signal,verdict:'SKIP',reason:'Synthetic negative finding.',expectedEffect:'Synthetic effect.'})),selectedMethods:[],rationale:'Synthetic comparison.',frozen:true,chosenPathId:'OPTION_0',pathChoiceReason:'Synthetic choice.'};
 return nextOutput(s);
}
function syntheticRun(r){
 let j=createWorkbenchJournal(r),s=openWorkbenchJournal(j),steps=0;
 while(s.pendingAction&&steps++<40){
  const o=fixtureOutput(s);const res=workStep(j,o);
  j=res.journal;s=res.session;
 }
 assert.equal(s.state,'SUCCESS_RUNTIME',s.reason);assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
 return {j,s,steps};
}
test('WB01 compact journal exact restored state and full default manuscript-only flow',()=>{
 const {j,s}=syntheticRun(man('鍵を机に置いた。\n「また明日」\n扉は開いたままだった。'));
 assert.deepEqual(restoreEditorJournal(j),s);assert.deepEqual(makeEditorJournal(s),j);
 assert.ok(JSON.stringify(j).length<JSON.stringify(s).length);
 assert.equal(s.sourceScope,'MANUSCRIPT_ONLY');assert.equal(s.v28Policy.mode,'ON');
 assert.ok(s.v28Plan&&s.literaryAutonomy&&s.displayReview&&s.surfaceJudgment);
});
test('WB02 material packet includes resident master when there is no pack',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));
 const {packet,materials}=makeHostPacket(j);
 assert.equal(packet.masterLayer.sha256,V28_SHA);assert.equal(materials[packet.masterLayer.material.$material],localV28());
 assert.equal(packet.bodyRefs.baseline.$material,packet.bodyRefs.current.$material);
 assert.equal(packet.sourceIndex.find(x=>x.kind==='PW_BODY').material.$material,packet.bodyRefs.current.$material);
});
test('WB03 missing master read attestation is not auto-filled',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const s=openWorkbenchJournal(j),o=nextOutput(s);delete o.v28ReadSha;
 const r=workStep(j,o);assert.equal(r.session.state,'STOP_EVIDENCE');assert.equal(r.session.reason,'V28_READ_ATTESTATION_REQUIRED');
});
test('WB04 envelope/whole source bounds mechanically computed only after explicit attestation',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const s=openWorkbenchJournal(j);
 const o={bodyRead:true,v28ReadSha:{$bind:'v28Sha'},designGoals:[],requirements:[],conflicts:[],reads:[{sourceId:s.sources[0].id,status:'HOST_ATTESTED_READ',note:'Synthetic explicit attestation.'}]};
 const env=compileHostOutput(s,sub(j,o));assert.equal(env.output.bodySha,s.baseline.sha256);assert.equal(env.output.reads[0].end,s.baseline.text.length);assert.equal(env.outputSha,digest(env.output));
 assert.equal(workStep(j,o).session.state,'WHOLE_TEXT_SCENE_MAP');
 const bad=clone(o);delete bad.reads[0].status;assert.throws(()=>workStep(j,bad),/EXPLICIT_READ_ATTESTATION_REQUIRED/);
});
test('WB05 stale packet, wrong explicit SHA, tampered journal are denied',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const s=openWorkbenchJournal(j);const input=sub(j,nextOutput(s));const r=submitHostPacket(j,input);
 assert.throws(()=>submitHostPacket(r.journal,input),/STALE_OR_WRONG_PACKET/);
 const bad=clone(input);bad.output.bodySha='not-current';assert.throws(()=>submitHostPacket(j,bad),/BINDING_MISMATCH/);
 const forged=clone(j);forged.request.body='別の本文';delete forged.journalSha;forged.journalSha=digest(forged);
 assert.throws(()=>restoreEditorJournal(forged),/JOURNAL_REPLAY_MISMATCH/);
});
test('WB06 exact, repeated, missing and surrogate-pair anchor boundaries',()=>{
 const j=createWorkbenchJournal(man('鍵。猫🐈。鍵。'));const s=openWorkbenchJournal(j);
 const wrap=o=>compileHostOutput(s,sub(j,o));
 assert.throws(()=>wrap({control:'HOLD',reason:'test',x:explicitRef('CURRENT','鍵。')}),/ANCHOR_AMBIGUOUS/);
 assert.throws(()=>wrap({control:'HOLD',reason:'test',x:explicitRef('CURRENT','missing')}),/ANCHOR_NOT_FOUND/);
 const x=wrap({control:'HOLD',reason:'test',x:explicitRef('CURRENT','鍵。',{occurrence:2})}).output.x;
 assert.equal(x.quote,'鍵。');assert.equal(x.start,6);
 assert.throws(()=>wrap({control:'HOLD',reason:'test',x:{$anchor:{scope:'CURRENT',start:4,end:5}}}),/ANCHOR_SPLITS_SURROGATE_PAIR/);
 const y=wrap({control:'HOLD',reason:'test',x:{$anchor:{scope:'CURRENT',from:0,to:{quote:'猫🐈'}}}}).output.x;
 assert.equal(y.quote,'鍵。');
});
test('WB07 anchored replacement mechanically assembled; original patch gate remains',()=>{
 const s=editing(request('OFF','鍵を机に置いた。\n説明を添えた。\n扉は開いたままだった。'),'CUT');
 const j=makeEditorJournal(s);const o={edits:[{edit_id:'E_WORKBENCH',op:'CUT',issueId:'I1',source_anchor:explicitRef('CURRENT','説明を添えた。\n'),after:'',issue_type:'INERT',expected_effect:'Synthetic cut',impact_scope:'Synthetic line',deletion_cost:'Synthetic example',reason:'Synthetic protocol assertion',factStatus:'EXISTING_MATERIAL_ONLY',authority:{sourceId:'V2',anchor:explicitRef('SOURCE','既存資料：鍵は机に置く。',{sourceId:'V2'})}}]};
 const result=workStep(j,o);assert.equal(result.session.state,'POST_EDIT_RECHECK',result.session.reason);
 assert.equal(result.session.candidate.text,'鍵を机に置いた。\n扉は開いたままだった。');
 assert.equal(result.session.candidate.edits[0].final_anchor.quote,'');
 const unsafe=clone(o);unsafe.edits[0].after='新事実';unsafe.edits[0].factStatus='NEW';assert.equal(workStep(j,unsafe).session.state,'STOP_UNSAFE_EDIT');
});
test('WB08 semantic output is not filled and direct path STOP matches',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const s=openWorkbenchJournal(j);
 const r=workStep(j,{bodyRead:true,v28ReadSha:{$bind:'v28Sha'},reads:[],requirements:[],designGoals:[],conflicts:[]});
 assert.equal(r.session.state,'STOP_EVIDENCE');assert.equal(r.session.reason,'READ_COVERAGE_SET_MISMATCH');
 assert.equal(restoreEditorJournal(r.journal).state,'STOP_EVIDENCE');
});
test('WB09 pause, continue and compact journal preservation',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const r=advanceEditorJournal(j,()=>({kind:'PAUSE',reason:'Synthetic pause'}));
 assert.equal(r.session.state,'PAUSED');const c=advanceEditorJournal(r.journal,()=>({kind:'RESUME'}));assert.equal(c.session.state,'SOURCE_PRECHECK');assert.equal(validateEditorSession(c.session).decision,'SESSION_VALID');
 assert.throws(()=>submitHostPacket(c.journal,sub(j,nextOutput(openWorkbenchJournal(j)))),/STALE_OR_WRONG_PACKET/);
});
function nativeRequest(){
 const episodeId='episode_001',m={episode_id:episodeId,usedAsReadSubstitute:false,usedAsStorySource:false,dynamicOverlay:false,autoInsert:false,profileActivates:false,activation_mode:'SELECT',writer_rule:'enabled_layers_only',enabled_layers:['surface_axis','focus_route']};
 const ms=source('EP_LAYER',JSON.stringify(m),'manifest'),ls=source('EP_LAYER','# Layer\n\n## Runtime Application\n\n- surface_axis: 鍵の置き方。\n- focus_route:\n  - start_point: object\n  - next_point: hand\n- unused_axis: 未選択。\n\n## Layer Boundary\n変更不可。','application');
 const basis=source('V2','既存条件：鍵を机に置いて扉を開けたままにする。','basis');
 const sources=[ms,ls,basis];const bases=m.enabled_layers.map(id=>({id,basis:{sourceId:'basis',anchor:A(basis.text)}}));
 const layerContract=buildNativeLayerContract({episodeId,sources,manifestSourceId:'manifest',applicationSourceId:'application',bases});
 return {episodeId,intent:'FINAL_EDIT',body:'鍵を机に置いた。扉は開いたままだった。',coreToKeep:'鍵と扉。',sources,layerContract};
}
test('WB10 native manifest preserves exact selected fields, no generated authority, master remains ON',()=>{
 const r=nativeRequest();const s=createEditorSession(r);assert.equal(s.state,'SOURCE_PRECHECK',s.reason);
 assert.equal(s.v28Policy.mode,'ON');assert.equal(s.layer.items.length,2);
 assert.equal(s.layer.items[1].expectedEffect,'- focus_route:\n  - start_point: object\n  - next_point: hand');
 assert.equal(s.layer.application.sourceId,'application');assert.equal(s.layer.items[0].selected.sourceId,'application');
 const packet=makeHostPacket(makeEditorJournal(s));assert.equal(packet.packet.masterLayer.sha256,V28_SHA);
});
test('WB11 native manifest mismatched mapping, wrong case and altered effect fail closed',()=>{
 const r=nativeRequest();const bad=clone(r);bad.layerContract.items[0].expectedEffect='invented';assert.equal(createEditorSession(bad).reason,'NATIVE_LAYER_SOURCE_BINDING_MISMATCH');
 const wrong=clone(r);wrong.episodeId='episode_999';assert.equal(createEditorSession(wrong).reason,'NATIVE_LAYER_EPISODE_MISMATCH');
 const missing=clone(r);missing.sources[1].text=missing.sources[1].text.replace('surface_axis','other_axis');missing.sources[1].sha256=sha256(missing.sources[1].text);
 assert.equal(createEditorSession(missing).reason,'NATIVE_LAYER_SELECTED_FIELD_NOT_FOUND:surface_axis');
});
test('WB12 native exact original condition coverage source is required, not generated JSON',()=>{
 const r=nativeRequest();let s=createEditorSession(r);
 const o={bodySha:s.baseline.sha256,bodyRead:true,v28ReadSha:V28_SHA,reads:s.sources.map(z=>({sourceId:z.id,sha256:z.sha256,start:0,end:z.text.length,status:'HOST_ATTESTED_READ',note:'synthetic explicit'})),conflicts:[],requirements:[{id:'G',source:{sourceId:'basis',anchor:A(r.sources[2].text)},expectedEffect:'Keep key and door.'},...s.layer.items.map(i=>({id:'R_'+i.id,source:i.selected,scope:'PROSE_EFFECT',layerItemId:i.id,expectedEffect:i.expectedEffect}))],designGoals:[{id:'D',priority:'CORE',source:{sourceId:'basis',anchor:A(r.sources[2].text)},objective:'Keep key.',readerEffect:'Understand door.',successSignal:'Door open.',reason:'Synthetic fixture.'}]};
 assert.equal(send(s,o).state,'WHOLE_TEXT_SCENE_MAP');
 const bad=clone(o);bad.requirements[1].source=s.layer.source;assert.equal(send(s,bad).reason,'NATIVE_LAYER_REQUIREMENT_SOURCE_MISMATCH');
});
test('WB13 no-op excerpt cannot count as actual challenger',()=>{
 let s=until(createEditorSession(request()),'INDEPENDENT_REVIEW_BOUNDARY');const o=nextOutput(s),mv=o.literaryAutonomy.maximumValueResponsibility,x=o.literaryAutonomy.alternatives.find(a=>a.method===mv.challengerMethod);
 x.trialText=x.trialAnchor.quote;x.trialSha=sha256(x.trialText);mv.challengerSha=x.trialSha;
 assert.equal(send(s,o).reason,'LITERARY_AUTONOMY_NOOP_TRIAL');
});
test('WB14 third verified visual reflow passes chain; display gate still required',()=>{
 const r=request('OFF','一行。\nまた一行。\n続く。');r.surfacePolicy='CONVERGED';delete r.displayPolicy;
 let s=until(createEditorSession(r),'VISUAL_REFLOW');
 const variants=['一行。\n\nまた一行。\n続く。','一行。\nまた一行。\n\n続く。','一行。\n\nまた一行。\n\n続く。'];
 for(let i=0;i<variants.length;i++){
  s=send(s,{baseSha:s.confirmed.sha256,body:variants[i],bodySha:sha256(variants[i])});assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND',s.reason);
  s=send(s,auditOutput(s,{post:true}));assert.equal(s.state,'DISPLAY_STYLE_AUDIT',s.reason);
  if(i<variants.length-1){const o=nextOutput(s);o.verdict='REBUILD';s=send(s,o);assert.equal(s.state,'VISUAL_REFLOW',s.reason);}
 }
 assert.equal(s.reflowOriginSha,s.surfaceJudgment.bodySha);
 assert.notEqual(s.reflowEvidence.beforeSha,s.reflowOriginSha);assert.equal(finish(s).state,'SUCCESS_RUNTIME');
});
test('WB15 native master works with authoritative partial pack and no episode layer',()=>{
 const s=createEditorSession({intent:'FINAL_EDIT',episodeId:'e',body:'鍵を机に置いた。',coreToKeep:'鍵を置く。',sources:[source('READY','鍵を机に置くという既存条件を明示する。')]});
 assert.equal(s.state,'SOURCE_PRECHECK');assert.equal(s.v28Policy.mode,'ON');assert.equal(s.layer,null);
 assert.equal(makeHostPacket(makeEditorJournal(s)).packet.masterLayer.sha256,V28_SHA);
 const next=send(s,nextOutput(s));assert.equal(next.pendingAction.payload.v28PlanRequired,true);
});
test('WB16 host view validator rejects before journal mutation',()=>{
 const j=createWorkbenchJournal(man('鍵を机に置いた。'));const s=openWorkbenchJournal(j);
 const input=sub(j,nextOutput(s));
 assert.throws(()=>submitHostPacket(j,input,()=>{throw Error('TAMPERED_VIEW');}),/TAMPERED_VIEW/);
 assert.equal(restoreEditorJournal(j).state,'SOURCE_PRECHECK');
});

test('WB18 conflicting native application header fails rather than downgrading to manuscript only',()=>{
 const r=nativeRequest();const bad=clone(r);const ls=bad.sources.find(x=>x.id==='application');
 ls.text=ls.text.replace('# Layer','# Layer\nactivation_mode: FULL');ls.sha256=sha256(ls.text);
 assert.throws(()=>buildNativeLayerContract({episodeId:bad.episodeId,sources:bad.sources,manifestSourceId:'manifest',applicationSourceId:'application',bases:bad.layerContract.items.map(i=>({id:i.id,basis:i.basis}))}),/NATIVE_LAYER_HEADER_CONFLICT:activation_mode/);
});
