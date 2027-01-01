import {readFileSync,readdirSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,relative,join} from 'node:path';
import {RUNTIME_VERSION,PACKAGE_VERSION,VERSION,BOOT_READ_ORDER,SKILLS,V28_SHA} from './program.js';
import {sha256,digest} from './editorial-evidence.js';
export const packageRoot=fileURLToPath(new URL('..',import.meta.url));
export function verifyPackage(root=packageRoot) {
 const errors=[];
 try {
  const files=[];function walk(dir){for(const name of readdirSync(dir)){const p=join(dir,name),st=lstatSync(p);if(st.isSymbolicLink())throw Error('SYMLINK_DENIED');if(st.isDirectory())walk(p);else files.push(relative(root,p).replaceAll('\\','/'));}}walk(root);files.sort();
  const manifest=JSON.parse(readFileSync(join(root,'RUNTIME_FILE_MANIFEST.json'),'utf8'));
  const program=JSON.parse(readFileSync(join(root,'manifest.json'),'utf8'));
  const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
  const registry=JSON.parse(readFileSync(join(root,'registry.json'),'utf8'));
  if(manifest.runtime!==RUNTIME_VERSION||manifest.packageVersion!==PACKAGE_VERSION||manifest.schema!=='TS90_CONVERGED_FILE_MANIFEST_v001')errors.push('MANIFEST_IDENTITY_MISMATCH');
  if(pkg.version!==VERSION||pkg.type!=='module'||program.version!==VERSION||program.runtimeVersion!==RUNTIME_VERSION||program.packageVersion!==PACKAGE_VERSION||registry.runtimeVersion!==RUNTIME_VERSION||registry.packageVersion!==PACKAGE_VERSION)errors.push('VERSION_IDENTITY_MISMATCH');
  if(digest(program.bootReadOrder)!==digest(BOOT_READ_ORDER)||digest(registry.skills)!==digest(SKILLS))errors.push('BOOT_OR_SKILL_REGISTRY_MISMATCH');
  const actual=files.filter(x=>x!=='RUNTIME_FILE_MANIFEST.json');
  const expected=manifest.files.map(x=>x.path).sort();
  if(digest(actual)!==digest(expected))errors.push('FILE_SET_MISMATCH');
  for(const e of manifest.files){if(!actual.includes(e.path))continue;const bytes=readFileSync(join(root,e.path));if(bytes.length!==e.bytes||sha256(bytes)!==e.sha256)errors.push('FILE_HASH_MISMATCH:'+e.path);}
  if(files.some(x=>/\.zip$/i.test(x)))errors.push('NESTED_ZIP_DENIED');
  const layer=readFileSync(join(root,'source/話レイヤー_v28_AI_NATIVE_CURRENT.md'));if(sha256(layer)!==V28_SHA)errors.push('V28_IDENTITY_MISMATCH');
  for(const e of program.legacySnapshot){const bytes=readFileSync(join(root,e.path));if(sha256(bytes)!==e.sha256||bytes.length!==e.bytes)errors.push('LEGACY_SNAPSHOT_CHANGED:'+e.path);}
  for(const p of BOOT_READ_ORDER)if(!actual.includes(p))errors.push('BOOT_FILE_MISSING:'+p);
  if(new Set(BOOT_READ_ORDER).size!==BOOT_READ_ORDER.length)errors.push('BOOT_ORDER_DUPLICATE');
  for(const p of actual.filter(p=>p.startsWith('source/')&&p.endsWith('.md')))if(!BOOT_READ_ORDER.includes(p))errors.push('ACTIVE_SOURCE_NOT_IN_BOOT_ORDER:'+p);
  for(const p of ['src/runtime-engine.js','src/editorial-evidence.js','src/program.js','src/cli.js','src/host-workbench.js','src/workbench-cli.js','START_HERE.js']){const t=readFileSync(join(root,p),'utf8');if(/PARA:DICE|PARADICE|天羽ひより|工房クロス/.test(t))errors.push('PROJECT_DATA_IN_GENERIC_CORE:'+p);if(/ts90-v001\.25/.test(t))errors.push('OLD_VERSION_IN_ACTIVE_CORE:'+p);}
  if(!pkg.scripts.test.includes('legacy/test/runtime.test.js')||!pkg.scripts.test.includes('legacy/test/runtime-engine.test.js')||!pkg.scripts.test.includes('test/*.test.js'))errors.push('TEST_COVERAGE_SCRIPT_INVALID');
  return {decision:errors.length?'PACKAGE_STRUCTURE_MISMATCH':'PACKAGE_STRUCTURE_OK',runtimeVersion:RUNTIME_VERSION,packageVersion:PACKAGE_VERSION,fileCount:files.length,legacyFiles:program.legacySnapshot.length,v28Sha:V28_SHA,errors};
 }catch(e){return {decision:'PACKAGE_STRUCTURE_MISMATCH',errors:[...errors,e.message]};}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const r=verifyPackage();console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;}
