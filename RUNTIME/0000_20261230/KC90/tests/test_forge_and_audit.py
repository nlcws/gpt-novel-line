import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
RUNTIME=BASE/'runtime'
sys.path.insert(0,str(RUNTIME))
from forge import forge_build, forge_verify, load_spec
from robustness import independent_audit
import kousei

AUDIT_ZIP=BASE/'integrations/ROBUSTNESS_AUDIT_RUNTIME_v002_MINIMAL.zip'

class FactoryTest(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.home=Path(self.tmp.name)
        self.runtime={'schema_version':'KOSEI_FORGE_SPEC_v001','kind':'runtime','artifact_id':'DEMO_RUNTIME',
                      'version':2,'purpose':'Generic self-test example','operations':['run','check'],'requirements':['run with proper inputs']}
        self.project={'schema_version':'KOSEI_FORGE_SPEC_v001','kind':'project','artifact_id':'DEMO_PROJECT',
                      'version':1,'purpose':'Create a project composition candidate','control_root_id':'000_C',
                      'shelves':[{'logical_id':'000_C','archive_pattern':'000_C.zip','owner':'ROOT_OWNER'},
                                 {'logical_id':'021_G','archive_pattern':'021_G_*.zip','owner':'GUIDANCE_OWNER'}]}
    def spec(self, obj):
        p=self.home/'spec.json';p.write_text(json.dumps(obj),encoding='utf8');return p

    def test_build_runtime(self):
        out=forge_build(self.spec(self.runtime),self.home/'out')
        self.assertEqual(out['status'],'BUILT_CANDIDATE_ONLY')
        self.assertEqual(forge_verify(Path(out['artifact']))['status'],'STRUCTURAL_PASS')
        self.assertFalse(out['not_verified']==[])

    def test_build_project(self):
        out=forge_build(self.spec(self.project),self.home/'out')
        self.assertEqual(out['status'],'BUILT_CANDIDATE_ONLY')
        with zipfile.ZipFile(out['artifact']) as z:
            d=json.loads(z.read('DEMO_PROJECT_v001/PROJECT_STRUCTURE.json'))
            self.assertEqual(d['control_root_id'],'000_C')
            self.assertEqual(d['semantic_project_data'],'NOT_PROVIDED')

    def test_no_overwrite(self):
        spec=self.spec(self.runtime)
        self.assertEqual(forge_build(spec,self.home/'out')['status'],'BUILT_CANDIDATE_ONLY')
        self.assertEqual(forge_build(spec,self.home/'out')['status'],'STOP')

    def test_deterministic_zip_hash(self):
        spec=self.spec(self.runtime)
        a=forge_build(spec,self.home/'out1')
        b=forge_build(spec,self.home/'out2')
        self.assertEqual(a['sha256'],b['sha256'])

    def test_empty_requirements_stop(self):
        self.runtime['requirements']=[]
        self.assertEqual(forge_build(self.spec(self.runtime),self.home/'out')['status'],'STOP')

    def test_no_project_owner_stop(self):
        self.project['shelves'][0]['owner']=''
        self.assertEqual(forge_build(self.spec(self.project),self.home/'out')['status'],'STOP')

    def test_duplicate_shelf_id_stop(self):
        self.project['shelves'].append({'logical_id':'021_G','archive_pattern':'021_G_v999.zip','owner':'X'})
        self.assertEqual(forge_build(self.spec(self.project),self.home/'out')['status'],'STOP')

    def test_no_path_style_ids(self):
        self.runtime['artifact_id']='../../ROOT'
        self.assertEqual(forge_build(self.spec(self.runtime),self.home/'out')['status'],'STOP')

    def test_generated_runtime_operations_are_honest(self):
        out=forge_build(self.spec(self.runtime),self.home/'out')
        extract=self.home/'extract'
        with zipfile.ZipFile(out['artifact']) as z:z.extractall(extract)
        entry=extract/'DEMO_RUNTIME_v002/runtime/entry.py'
        r=subprocess.run([sys.executable,str(entry),'run'],capture_output=True,text=True)
        self.assertEqual(r.returncode,2)
        self.assertEqual(json.loads(r.stdout)['status'],'HOLD_IMPLEMENTATION_REQUIRED')
        r=subprocess.run([sys.executable,'-m','unittest','discover','-s','tests','-v'],cwd=entry.parents[1],capture_output=True,text=True)
        self.assertEqual(r.returncode,0,r.stderr)

    def test_manifest_tamper_detected(self):
        out=forge_build(self.spec(self.runtime),self.home/'out')
        p=Path(out['artifact']);q=self.home/'tampered.zip'
        with zipfile.ZipFile(p) as src,zipfile.ZipFile(q,'w') as dst:
            for name in src.namelist():
                data=src.read(name)
                if name.endswith('README.md'):data=b'tampered'
                dst.writestr(name,data)
        r=forge_verify(q)
        self.assertEqual(r['status'],'STOP')
        self.assertTrue(any('HASH_OR_SIZE' in e for e in r['issues']))

    def test_stage_detects_candidate_change(self):
        mt=self.home/'mount';mt.mkdir()
        for f in ['000_C.zip','021_G_v001.zip','PKDB_VOLUME_0001.zip']:
            with zipfile.ZipFile(mt/f,'w') as z:z.writestr('README.md','hello')
        cand=self.home/'021_G_v002.zip'
        with zipfile.ZipFile(cand,'w') as z:z.writestr('README.md','original')
        profile={'required_archives':['000_C.zip','021_G_*','PKDB_VOLUME_*'],'reference_docs':[],'_base':str(self.home)}
        changes=self.home/'changes.json';changes.write_text(json.dumps({'mode':'DIFF_UPDATE','changes':[{'current_archive':'021_G_v001.zip','candidate_archive':str(cand)}]}))
        profile_path=self.home/'profile.json'
        profile_path.write_text(json.dumps({k:v for k,v in profile.items() if not k.startswith('_')}))
        profile['_profile_path']=str(profile_path.resolve())
        assessment=kousei.assess_change_set(mt,changes,profile)
        self.assertEqual(assessment['status'],'READY_FOR_USER_REVIEW')
        with zipfile.ZipFile(cand,'w') as z:z.writestr('README.md','changed after plan')
        result=kousei.stage_candidate(assessment,self.home/'stage')
        self.assertEqual(result['status'],'STOP')
        self.assertFalse((self.home/'stage').exists())

    def test_stage_detects_mount_change(self):
        mt=self.home/'mount';mt.mkdir()
        for f in ['000_C.zip','021_G_v001.zip']:
            with zipfile.ZipFile(mt/f,'w') as z:z.writestr('README.md','x')
        cand=self.home/'021_G_v002.zip'
        with zipfile.ZipFile(cand,'w') as z:z.writestr('README.md','new')
        profile={'required_archives':['000_C.zip','021_G_*'],'reference_docs':[],'_base':str(self.home)}
        changes=self.home/'changes.json';changes.write_text(json.dumps({'mode':'DIFF_UPDATE','changes':[{'current_archive':'021_G_v001.zip','candidate_archive':str(cand)}]}))
        profile_path=self.home/'profile.json'
        profile_path.write_text(json.dumps({k:v for k,v in profile.items() if not k.startswith('_')}))
        profile['_profile_path']=str(profile_path.resolve())
        assessment=kousei.assess_change_set(mt,changes,profile)
        with zipfile.ZipFile(mt/'021_G_v001.zip','w') as z:z.writestr('README.md','changed')
        self.assertEqual(kousei.stage_candidate(assessment,self.home/'stage')['status'],'STOP')

    def test_windows_unsafe_path_stop(self):
        p=self.home/'bad.zip'
        with zipfile.ZipFile(p,'w') as z:z.writestr('C:/bad.txt','oops')
        self.assertIn('ZIP_UNSAFE_MEMBER',[e.code for e in kousei.zip_check(p)])

    def test_symlink_unsafe_path_stop(self):
        p=self.home/'bad.zip'
        with zipfile.ZipFile(p,'w') as z:
            x=zipfile.ZipInfo('link');x.create_system=3;x.external_attr=(0o120777<<16)
            z.writestr(x,'elsewhere')
        self.assertIn('ZIP_SYMLINK_MEMBER',[e.code for e in kousei.zip_check(p)])

    def test_cli_forge(self):
        p=self.spec(self.runtime)
        r=subprocess.run([sys.executable,str(RUNTIME/'kousei.py'),'forge','--spec',str(p),'--dest',str(self.home/'out')],capture_output=True,text=True)
        self.assertEqual(r.returncode,0,r.stdout+r.stderr)
        self.assertEqual(json.loads(r.stdout)['status'],'BUILT_CANDIDATE_ONLY')

    @unittest.skipUnless(AUDIT_ZIP.exists(),'Audit policy ZIP not available in developer workspace')
    def test_policy_and_independent_audit(self):
        out=forge_build(self.spec(self.runtime),self.home/'out')
        result=independent_audit(Path(out['artifact']),AUDIT_ZIP)
        self.assertEqual(result['status'],'UNVERIFIED')
        self.assertEqual(result['structural_status'],'PASS')
        self.assertIn('MANIFEST_CONTENT_HASHES_PASS',result['reproduced_claims'])

    @unittest.skipUnless(AUDIT_ZIP.exists(),'Audit policy ZIP not available in developer workspace')
    def test_independent_audit_catches_mutation(self):
        out=forge_build(self.spec(self.runtime),self.home/'out')
        src=Path(out['artifact']);dst=self.home/'bad.zip'
        with zipfile.ZipFile(src) as z,zipfile.ZipFile(dst,'w') as w:
            for name in z.namelist():w.writestr(name,b'evil' if name.endswith('README.md') else z.read(name))
        result=independent_audit(dst,AUDIT_ZIP)
        self.assertEqual(result['structural_status'],'FAIL')
        self.assertTrue(any('MANIFEST_HASH_MISMATCH' in x for x in result['new_findings']))

if __name__=='__main__':unittest.main()
