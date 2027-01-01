import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorSession,resumeEditorSession,validateEditorSession} from '../src/runtime-engine.js';
import {request,source,nextOutput,send,A} from './helpers.js';

test('REALPACK01: process-only EXECUTION_QUEUE may be read without promoting to story requirements',()=>{
 const r=request('OFF');
 r.sources.push(source('EXECUTION_QUEUE','Process Q01 then Q02. This is not a world-fact source.'));
 let s=createEditorSession(r);
 assert.equal(s.state,'SOURCE_PRECHECK');
 let o=nextOutput(s);
 o.requirements=o.requirements.filter(x=>x.source?.sourceId!=='EXECUTION_QUEUE');
 // The EXECUTION_QUEUE bytes are included in reads, but have no authority to create mandatory canon.
 assert(o.reads.some(x=>x.sourceId==='EXECUTION_QUEUE'));
 assert(!o.requirements.some(x=>x.source?.sourceId==='EXECUTION_QUEUE'));
 s=send(s,o);
 assert.equal(s.state,'WHOLE_TEXT_SCENE_MAP',JSON.stringify({state:s.state,reason:s.reason}));
 assert.equal(validateEditorSession(s).decision,'SESSION_VALID');
});

test('REALPACK02: EXECUTION_QUEUE still cannot create canonical story requirements',()=>{
 const r=request('OFF');
 r.sources.push(source('EXECUTION_QUEUE','Process Q01 then Q02. This is not a world-fact source.'));
 const s=createEditorSession(r);
 const o=nextOutput(s);
 const p=s.sources.find(x=>x.id==='EXECUTION_QUEUE');
 o.requirements.push({id:'BAD_FROM_PROCESS',source:{sourceId:p.id,anchor:A(p.text)},expectedEffect:'invent mandatory scene'});
 const next=send(s,o);
 assert.equal(next.state,'STOP_EVIDENCE');
 assert.match(next.reason,/REQUIREMENT_SELF_AUTHORITY_DENIED/);
});
