import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {request, source, editing, editOutput, send, nextOutput, A, until} from './helpers.js';
const halted=s=>assert.match(s.state,/^(STOP|HOLD)/,`unexpected ${s.state}`);
const refresh=(r)=>{const x=r.layerContract;const txt=JSON.stringify({activation:x.activation,bindingManifest:x.bindingManifest,items:x.items});const src=r.sources.find(x=>x.kind==='EP_LAYER');src.text=txt;src.sha256=sha256(txt);x.source.anchor=A(txt);return r;};

test('AD01 post-edit must reject unselected scene layer in regenerated scene map',()=>{
 let s=editing(request('SELECT'),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.scenes[0].layers=['SURFACE_AXIS','NOT_SELECTED'];
 halted(send(s,o));
});
test('AD02 post-edit must reject drop of selected layer from every scene',()=>{
 let s=editing(request('SELECT'),'REWRITE');s=send(s,editOutput(s,0,1,'鍵束','REWRITE'));
 const o=nextOutput(s);o.scenes[0].layers=[];
 halted(send(s,o));
});
test('AD03 new scene map must trace selected layer to an actual scene',()=>{
 let s=until(createEditorSession(request('SELECT')),'WHOLE_TEXT_SCENE_MAP');const o=nextOutput(s);o.scenes[0].layers=[];
 s=send(s,o);assert.equal(s.state,'ISSUE_AND_EFFECT_AUDIT');halted(send(s,nextOutput(s)));
});
test('AD04 layer effect cannot be based solely on optional sample not design authority',()=>{
 const r=request('SELECT');r.sources.push(source('OPTIONAL_SAMPLE','便利なサンプル文','UNAUTHORITY'));
 r.layerContract.items[0].basis={sourceId:'UNAUTHORITY',anchor:A('便利なサンプル文')};
 halted(createEditorSession(refresh(r)));
});
test('AD05 a body cannot certify its own newly asserted world facts',()=>{
 const s=until(createEditorSession(request()),'ISSUE_AND_EFFECT_AUDIT');const o=nextOutput(s);
 o.bodyFacts[0].source={sourceId:'__RECEIVED_BODY__',anchor:A(s.baseline.text)};
 halted(send(s,o));
});
test('AD06 a frozen condition cannot be sourced only from the draft being edited',()=>{
 const s=createEditorSession(request());const o=nextOutput(s);
 o.requirements.push({id:'SELF_CONDITION',source:{sourceId:'__RECEIVED_BODY__',anchor:A(s.baseline.text)},expectedEffect:'本文の任意の文を正本にする'});
 halted(send(s,o));
});
