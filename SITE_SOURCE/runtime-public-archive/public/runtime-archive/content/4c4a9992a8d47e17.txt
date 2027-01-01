import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession} from '../src/runtime-engine.js';
import {sha256,localV28} from '../src/editorial-evidence.js';
import {request,source,issue,nextOutput,until,send,editing,editOutput,auditOutput,A} from './helpers.js';
const stopped=(s,code)=>{assert.match(s.state,/^(STOP|HOLD)/);assert.match(s.reason,code);};
test('AD07 an unedited issue cannot be marked RESOLVED',()=>{
 const s=until(createEditorSession(request()),'ISSUE_AND_EFFECT_AUDIT');const i=issue(s);i.disposition='RESOLVED';stopped(send(s,auditOutput(s,{issues:[i]})),/ISSUE_RESOLUTION_WITHOUT_CURRENT_EDIT_EFFECT/);
});
test('AD08 rolled-back branch edits cannot be laundered as issue resolution',()=>{
 let s=editing();s=send(s,editOutput(s,0,1,''));let o=nextOutput(s);o.editChecks[0].heat='LOST';s=send(s,o);assert.equal(s.branches[0].status,'ROLLED_BACK');stopped(send(s,nextOutput(s)),/ISSUE_RESOLUTION_WITHOUT_CURRENT_EDIT_EFFECT/);
});
test('AD09 an EP_LAYER cannot supply a new canonical fact via claims',()=>{
 const r=request();const ep=r.sources.find(x=>x.kind==='EP_LAYER');ep.text+='新世界';ep.sha256=sha256(ep.text);ep.claims=[{key:'invented-canon',value:'新世界',anchor:A(ep.text,ep.text.length-3,ep.text.length)}];stopped(createEditorSession(r),/SOURCE_CLAIM_NOT_CANON_AUTHORITY/);
});
test('AD10 v28 dictionary is not an authority for invented story facts',()=>{
 const r=request();const text=localV28();const x=source('V28_RUNTIME',text);x.claims=[{key:'new-setting',value:'SURFACE_AXIS',anchor:A(text,text.indexOf('SURFACE_AXIS'),text.indexOf('SURFACE_AXIS')+12)}]; // source does not become canon even if its text contains a phrase
 r.sources.push(x);const s=createEditorSession(r);stopped(s,/SOURCE_CLAIM_NOT_CANON_AUTHORITY|SOURCE_CLAIM_VALUE_NOT_QUOTED/);
});
test('AD11 received draft cannot be promoted into canonical claim registry',()=>{
 const r=request();r.sources.push(source('PW_BODY',r.body,'SELF-DRAFT'));const x=r.sources.at(-1);x.claims=[{key:'world_fact',value:'鍵',anchor:A(x.text,0,1)}];stopped(createEditorSession(r),/SOURCE_CLAIM_NOT_CANON_AUTHORITY/);
});
test('AD12 a changed issue type cannot be attached to a valid edit transaction',()=>{
 const s=editing();const o=editOutput(s,0,1,'');o.edits[0].issue_type='CONTRADICTION';stopped(send(s,o),/EDIT_ISSUE_TYPE_CHANGED/);
});
test('AD13 a rightful canonical fact claim from V2 is still allowed',()=>{
 const r=request();const v=r.sources.find(x=>x.kind==='V2');v.text+='正本の新語';v.sha256=sha256(v.text);v.claims=[{key:'canon',value:'正本の新語',anchor:A(v.text,v.text.length-5,v.text.length)}];assert.equal(createEditorSession(r).state,'SOURCE_PRECHECK');
});
test('AD14 original draft issue not edited cannot be dismissed after budget rollback',()=>{
 let s=editing();s=send(s,editOutput(s,0,1,''));const o=nextOutput(s);o.editChecks[0].classification='DEGRADED';s=send(s,o);const n=nextOutput(s);n.issues[0].disposition='OPEN';n.decision='KEEP';const x=send(s,n);assert.equal(x.state,'HOLD_EDITOR_REVIEW');
});
test('AD15 OFF does not manufacture a mandatory layer requirement',()=>{
 const s=until(createEditorSession(request('OFF')),'WHOLE_TEXT_SCENE_MAP');assert.equal(s.requirements.some(x=>x.source.sourceId==='EP_LAYER'),false);
});
test('AD16 layer-origin requirement must be typed as prose effect, never plot fact',()=>{
 const s=createEditorSession(request('SELECT'));const o=nextOutput(s);const q=o.requirements.find(x=>x.source.sourceId==='EP_LAYER');q.scope='STORY_CONDITION';stopped(send(s,o),/EP_LAYER_STORY_REQUIREMENT_DENIED/);
});
test('AD17 layer-origin requirement cannot select an unenabled layer',()=>{
 const s=createEditorSession(request('SELECT'));const o=nextOutput(s);const q=o.requirements.find(x=>x.source.sourceId==='EP_LAYER');q.layerItemId='UNSELECTED';stopped(send(s,o),/EP_LAYER_UNSELECTED_REQUIREMENT_DENIED/);
});
test('AD18 selected layer effect cannot be dropped at source precheck',()=>{
 const s=createEditorSession(request('SELECT'));const o=nextOutput(s);o.requirements=o.requirements.filter(x=>x.source.sourceId!=='EP_LAYER');stopped(send(s,o),/EP_LAYER_REQUIREMENT_SET_MISMATCH/);
});
test('AD19 a scene anchor must not cut an emoji surrogate pair',()=>{
 const text='猫🐈が鍵を運ぶ。';const s=until(createEditorSession(request('OFF',text)),'WHOLE_TEXT_SCENE_MAP');const o=nextOutput(s);const offset=text.indexOf('🐈')+1;o.scenes[0].anchor=A(text,0,offset);stopped(send(s,o),/ANCHOR_SPLITS_SURROGATE_PAIR/);
});
test('AD20 edit patch cannot cut only half of a Unicode symbol',()=>{
 const text='猫🐈が鍵を運ぶ。';const s=editing(request('OFF',text),'CUT');const offset=text.indexOf('🐈')+1;const o=editOutput(s,offset,offset+1,'');stopped(send(s,o),/ANCHOR_SPLITS_SURROGATE_PAIR/);
});
test('AD21 unpaired surrogate in received original text is rejected',()=>{
 const r=request('OFF','猫\uD83D');stopped(createEditorSession(r),/BODY_UTF16_INVALID/);
});
test('AD22 unpaired surrogate in editing after is rejected',()=>{
 const s=editing(request(),'REWRITE');const o=editOutput(s,0,1,'\uD83D','REWRITE');stopped(send(s,o),/PATCH_BEFORE_AFTER_INVALID/);
});
test('AD23 execution queue does not originate canonical story facts',()=>{
 const r=request();const x=source('EXECUTION_QUEUE','次の動作は作業手順である。');x.claims=[{key:'invented-canon',value:'作業手順',anchor:A(x.text,7,11)}];r.sources.push(x);const s=createEditorSession(r);assert.match(s.state,/^(STOP|HOLD)/);
});
