import test from 'node:test';
import assert from 'node:assert/strict';
import {cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyPackage,packageRoot} from '../src/verify-package.js';
import {BOOT_READ_ORDER} from '../src/program.js';
import {sha256,digest} from '../src/editorial-evidence.js';
import {createEditorSession,validateEditorSession} from '../src/runtime-engine.js';

function withCopy(run) {
 const root=mkdtempSync(join(tmpdir(),'ts90-clean-test-'));
 try {cpSync(packageRoot,root,{recursive:true});run(root);} finally {rmSync(root,{recursive:true,force:true});}
}
function reviseJson(root,path,change) {
 const f=join(root,path),data=JSON.parse(readFileSync(f,'utf8'));
 change(data);
 const bytes=Buffer.from(JSON.stringify(data,null,2)+'\n');
 writeFileSync(f,bytes);
 const mf=join(root,'RUNTIME_FILE_MANIFEST.json'),m=JSON.parse(readFileSync(mf,'utf8'));
 const e=m.files.find(x=>x.path===path);
 assert.ok(e);e.sha256=sha256(bytes);e.bytes=bytes.length;
 writeFileSync(mf,JSON.stringify(m,null,2)+'\n');
}
test('CLEAN01 current package and all active source paths are boot-covered',()=>{
 assert.equal(verifyPackage().decision,'PACKAGE_STRUCTURE_OK');
 assert.equal(new Set(BOOT_READ_ORDER).size,BOOT_READ_ORDER.length);
 for(const p of readdirSync(join(packageRoot,'source')).filter(p=>p.endsWith('.md'))) assert.ok(BOOT_READ_ORDER.includes('source/'+p),p);
 for(const p of ['src/literary-autonomy.js','src/json-data.js','source/FINAL_EDITOR_COMPLETION_POLICY_v001.md']) assert.ok(BOOT_READ_ORDER.includes(p));
});
test('CLEAN02 rehashed stale program semver cannot pass package identity',()=>withCopy(root=>{
 reviseJson(root,'manifest.json',x=>x.version='2.6.0');
 const result=verifyPackage(root);
 assert.equal(result.decision,'PACKAGE_STRUCTURE_MISMATCH');
 assert.ok(result.errors.includes('VERSION_IDENTITY_MISMATCH'));
 assert.ok(!result.errors.some(e=>e.startsWith('FILE_HASH_MISMATCH')));
}));
test('CLEAN03 rehashed stale registry package identity cannot pass',()=>withCopy(root=>{
 reviseJson(root,'registry.json',x=>x.packageVersion='TS90_v002_12_MAXIMUM_EDITORIAL_RESPONSIBILITY_CANDIDATE');
 const result=verifyPackage(root);
 assert.equal(result.decision,'PACKAGE_STRUCTURE_MISMATCH');
 assert.ok(result.errors.includes('VERSION_IDENTITY_MISMATCH'));
 assert.ok(!result.errors.some(e=>e.startsWith('FILE_HASH_MISMATCH')));
}));
test('CLEAN04 rehashed missing boot-order entry is still rejected',()=>withCopy(root=>{
 reviseJson(root,'manifest.json',x=>x.bootReadOrder=x.bootReadOrder.filter(p=>p!=='source/FINAL_EDITOR_COMPLETION_POLICY_v001.md'));
 const result=verifyPackage(root);
 assert.equal(result.decision,'PACKAGE_STRUCTURE_MISMATCH');
 assert.ok(result.errors.includes('BOOT_OR_SKILL_REGISTRY_MISMATCH'));
}));
test('CLEAN05 new active source cannot slip past boot coverage',()=>withCopy(root=>{
 const path='source/UNBOUND_ACTIVE_SOURCE.md',bytes=Buffer.from('# Unbound source\n');
 writeFileSync(join(root,path),bytes);
 const mf=join(root,'RUNTIME_FILE_MANIFEST.json'),m=JSON.parse(readFileSync(mf,'utf8'));
 m.files.push({path,bytes:bytes.length,sha256:sha256(bytes)});writeFileSync(mf,JSON.stringify(m,null,2)+'\n');
 const result=verifyPackage(root);
 assert.equal(result.decision,'PACKAGE_STRUCTURE_MISMATCH');
 assert.ok(result.errors.includes('ACTIVE_SOURCE_NOT_IN_BOOT_ORDER:'+path));
 assert.ok(!result.errors.includes('FILE_SET_MISMATCH'));
}));
test('CLEAN06 previous v002.12 identity is not silently migrated',()=>{
 const s=createEditorSession({intent:'BOOT'});
 s.runtimeVersion='ts90-v002.12-maximum-editorial-responsibility';
 s.packageVersion='TS90_v002_12_MAXIMUM_EDITORIAL_RESPONSIBILITY_CANDIDATE';
 delete s.snapshotSha;s.snapshotSha=digest(s);
 assert.equal(validateEditorSession(s).decision,'SESSION_INVALID');
});
