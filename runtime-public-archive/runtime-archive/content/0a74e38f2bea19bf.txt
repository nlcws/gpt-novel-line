import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {sha256} from '../src/editorial-evidence.js';
import {displayDiagnostics} from '../src/display-discipline.js';
import {request,until,send,auditOutput,A} from './helpers.js';

test('RETRY: valid first reflow permits second display-only reflow after REBUILD',()=>{
 const r=request('OFF','一行。\nまた一行。\n続く。');r.surfacePolicy='CONVERGED';delete r.displayPolicy;
 let s=until(createEditorSession(r),'VISUAL_REFLOW');assert.equal(s.state,'VISUAL_REFLOW');
 const text=s.pendingAction.payload.body, first=text.replace('。\n','。\n\n');
 s=send(s,{baseSha:sha256(text),body:first,bodySha:sha256(first)});
 assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND',s.reason);
 s=send(s,auditOutput(s,{post:true}));assert.equal(s.state,'DISPLAY_STYLE_AUDIT');
 const a=s.pendingAction.payload.assignment;
 const out={bodySha:sha256(first),profileId:a.profileId,assignmentSha:s.pendingAction.payload.assignmentSha,verdict:'REBUILD',reason:'The layout is unnecessarily fractured.',windows:a.windows.map(w=>({id:w.id,windowSha:w.sha256,actual:A(first,w.anchor.start,w.anchor.end),verdict:'REBUILD',reason:'Too many breaks in a continuous idea.',alternative:'Merge nonessential breaks.'}))};
 s=send(s,out);assert.equal(s.state,'VISUAL_REFLOW',s.reason);
 s=send(s,{baseSha:sha256(first),body:text,bodySha:sha256(text)});
 assert.equal(s.state,'POST_REFLOW_EVIDENCE_REBIND',s.reason);
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});
test('DENSITY: 72-character p75 is advisory not forced layout failure',()=>{
 const body=Array.from({length:42},()=> '描写を残して呼吸を整える。'.repeat(12)).join('\n\n');
 const d=displayDiagnostics(body);
 assert.ok(d.stat.p75>72);assert.ok(d.notices.includes('REVIEW_WHOLE_WORK_PROSE_DENSITY'));
 assert.ok(!d.flags.includes('WHOLE_WORK_DENSE_LAYOUT'));
});
