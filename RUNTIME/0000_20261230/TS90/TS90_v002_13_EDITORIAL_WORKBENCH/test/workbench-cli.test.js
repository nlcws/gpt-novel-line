import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cli=fileURLToPath(new URL('../src/workbench-cli.js',import.meta.url));
function run(...args){return spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});}
test('WB17 CLI has atomic journal persistence, stale/material rejection and read-only preview',()=>{
 const root=mkdtempSync(join(tmpdir(),'ts90wb-')),dir=join(root,'job'),req=join(root,'req.json'),response=join(root,'response.json');
 try{
  writeFileSync(req,JSON.stringify({intent:'FINAL_EDIT',episodeId:'TEST',body:'鍵を机に置いた。'}));
  assert.equal(run('start',req,dir).status,0);
  const journalPath=join(dir,'journal.json'),before=readFileSync(journalPath,'utf8'),packet=JSON.parse(readFileSync(join(dir,'packet.json'),'utf8'));
  const output={bodyRead:true,v28ReadSha:{$bind:'v28Sha'},reads:[{sourceId:'__RECEIVED_BODY__',status:'HOST_ATTESTED_READ',note:'Synthetic host trial.'}],requirements:[],designGoals:[],conflicts:[]};
  writeFileSync(response,JSON.stringify({schema:'TS90_HOST_SUBMISSION_v001',packetToken:packet.packetToken,output}));
  const mat=join(dir,'materials',packet.bodyRefs.current.$material+'.txt'),bytes=readFileSync(mat);
  writeFileSync(mat,'tampered');assert.notEqual(run('submit',dir,response).status,0);assert.equal(readFileSync(journalPath,'utf8'),before);
  writeFileSync(mat,bytes);
  assert.equal(run('preview',dir,response).status,0);assert.equal(readFileSync(journalPath,'utf8'),before);
  writeFileSync(join(dir,'.workbench.lock'),'occupied');assert.notEqual(run('submit',dir,response).status,0);assert.equal(readFileSync(journalPath,'utf8'),before);rmSync(join(dir,'.workbench.lock'));
  assert.equal(run('submit',dir,response).status,0);assert.notEqual(readFileSync(journalPath,'utf8'),before);
  const after=readFileSync(journalPath,'utf8');assert.notEqual(run('submit',dir,response).status,0);assert.equal(readFileSync(journalPath,'utf8'),after);
  assert.equal(existsSync(join(dir,'.workbench.lock')),false);
 }finally{rmSync(root,{recursive:true,force:true});}
});
