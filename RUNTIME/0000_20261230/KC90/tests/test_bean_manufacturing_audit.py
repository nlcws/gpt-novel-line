import io
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'runtime'))
from forge import forge_build
from audit_gate import audit_candidate, manufacture_candidate, DEFAULT_POLICY, _implementation_gate
from robustness import independent_audit

class BeanManufacturingAuditTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.base=Path(self.temp.name)
        self.spec=self.base/'spec.json'
        self.spec.write_text(json.dumps({
            'schema_version':'KOSEI_FORGE_SPEC_v001','kind':'runtime',
            'artifact_id':'BEAN_CASE','version':1,'purpose':'test',
            'operations':['run'],'requirements':['run requires a true implementation']
        }),encoding='utf8')
        self.obj=forge_build(self.spec,self.base/'out')
        self.assertEqual(self.obj['status'],'BUILT_CANDIDATE_ONLY')
        self.target=Path(self.obj['artifact'])

    def test_root_manifest_now_audited(self):
        # Runtime itself has a top-level manifest, not a nested forged one.
        from tempfile import NamedTemporaryFile
        p=self.base/'root.zip'
        with zipfile.ZipFile(p,'w') as z:
            z.writestr('MANIFEST.json',json.dumps({'files':[{
                'path':'payload.txt','bytes':4,'sha256':'deadbeef'}]}))
            z.writestr('payload.txt',b'good')
        report=independent_audit(p,DEFAULT_POLICY)
        self.assertEqual(report['structural_status'],'FAIL')
        self.assertTrue(any('MANIFEST_HASH_MISMATCH' in q for q in report['new_findings']))

    def test_runtime_package_without_forge_config_is_classified_not_misreported(self):
        p=self.base/'runtime.zip'
        identity={"schema":"KOSEI_RUNTIME_IDENTITY_V001","runtime_id":"KOUSEI_KOUBOU","version":"v001"}
        with zipfile.ZipFile(p,'w') as z:
            z.writestr('RUNTIME_IDENTITY.json',json.dumps(identity))
        result=_implementation_gate(p)
        self.assertEqual(result['result'],'UNVERIFIED')
        self.assertEqual(result['reason'],'RUNTIME_PACKAGE_DOMAIN_AND_HOST_EVIDENCE_REMAINS_SEPARATE')
        self.assertEqual(result['runtimeId'],'KOUSEI_KOUBOU')

    def test_new_gate_detects_tamper_and_holds_unimplemented(self):
        out=audit_candidate(self.target)
        self.assertEqual(out['reproduction']['structural_status'],'PASS')
        self.assertEqual(out['canary']['result'],'DETECTED')
        self.assertEqual(out['implementation']['reason'],'HOLD_IMPLEMENTATION_REQUIRED')
        self.assertEqual(out['status'],'HOLD')
        self.assertEqual(out['release_gate'],'BLOCKED')

    def test_auditing_leaves_source_bytes_unchanged(self):
        before=self.target.read_bytes()
        audit_candidate(self.target)
        self.assertEqual(before,self.target.read_bytes())

    def test_prior_pass_claim_must_match_bytes(self):
        out=audit_candidate(self.target,prior_claim={'status':'STRUCTURAL_PASS','sha256':'1'*64})
        self.assertEqual(out['status'],'FAIL')
        self.assertIn('PRIOR_PASS_TARGET_BYTES_DIFFER',out['issues'])

    def test_fabricated_prior_claim_is_hold(self):
        out=audit_candidate(self.target,prior_claim={'status':'SUPERPASS'})
        self.assertEqual(out['status'],'HOLD')

    def test_mutated_input_fails(self):
        other=self.base/'bad.zip'
        with zipfile.ZipFile(self.target) as z,zipfile.ZipFile(other,'w') as w:
            for name in z.namelist():
                b=z.read(name)
                if name.endswith('README.md'):b+=b'not in manifest'
                w.writestr(name,b)
        self.assertEqual(audit_candidate(other)['status'],'FAIL')

    def test_missing_input_holds(self):
        self.assertEqual(audit_candidate(self.base/'not-real.zip')['status'],'HOLD')

    def test_corrupted_audit_policy_holds(self):
        p=self.base/'policy.zip';p.write_bytes(b'fake zip')
        self.assertEqual(audit_candidate(self.target,p)['status'],'HOLD')

    def test_manifestless_input_cannot_be_passed(self):
        p=self.base/'manifestless.zip'
        with zipfile.ZipFile(p,'w') as z:z.writestr('plain.txt','hello')
        out=audit_candidate(p)
        self.assertEqual(out['status'],'HOLD')
        self.assertEqual(out['canary']['result'],'NOT_RUN')

    def test_manufacture_is_integrated_and_non_adopted(self):
        out=manufacture_candidate(self.spec,self.base/'manufacture')
        self.assertEqual(out['status'],'BUILT_AUDITED_CANDIDATE_HOLD')
        report=json.loads(Path(out['audit_report']).read_text())
        self.assertEqual(report['canary']['result'],'DETECTED')
        self.assertEqual(report['status'],'HOLD')
        self.assertEqual(report['prior_claim']['sha256'],out['sha256'])
        self.assertTrue(Path(out['artifact']).exists())

    def test_manufacture_does_not_overwrite(self):
        first=manufacture_candidate(self.spec,self.base/'manufacture')
        second=manufacture_candidate(self.spec,self.base/'manufacture')
        self.assertEqual(first['status'],'BUILT_AUDITED_CANDIDATE_HOLD')
        self.assertEqual(second['status'],'STOP')

    def test_cli_manufacture(self):
        p=subprocess.run([sys.executable,str(ROOT/'runtime/kousei.py'),'manufacture',
            '--spec',str(self.spec),'--dest',str(self.base/'cli')],capture_output=True,text=True)
        self.assertEqual(p.returncode,2,p.stderr+p.stdout)
        self.assertEqual(json.loads(p.stdout)['audit_release_gate'],'BLOCKED')

    def test_cli_audit_candidate(self):
        p=subprocess.run([sys.executable,str(ROOT/'runtime/kousei.py'),'audit-candidate',
            '--target',str(self.target)],capture_output=True,text=True)
        self.assertEqual(p.returncode,2,p.stderr+p.stdout)
        self.assertEqual(json.loads(p.stdout)['status'],'HOLD')

    def test_cli_audit_unknown_semantics_exits_nonzero(self):
        p=self.base/'claimed.zip'
        with zipfile.ZipFile(self.target) as z,zipfile.ZipFile(p,'w') as w:
            members={n:z.read(n) for n in z.namelist()}
        cn=next(n for n in members if n.endswith('/CONFIG.json'))
        mn=next(n for n in members if n.endswith('/MANIFEST.json'))
        conf=json.loads(members[cn]);conf['operations']['run']='IMPLEMENTED_CLAIM'
        body=json.dumps(conf).encode('utf8');members[cn]=body
        import hashlib
        manifest=json.loads(members[mn])
        for item in manifest['files']:
            if item['path']=='CONFIG.json':
                item['bytes']=len(body);item['sha256']=hashlib.sha256(body).hexdigest()
        members[mn]=json.dumps(manifest).encode('utf8')
        with zipfile.ZipFile(p,'w') as z:
            for n,b in members.items():z.writestr(n,b)
        cmd=subprocess.run([sys.executable,str(ROOT/'runtime/kousei.py'),'audit-candidate',
            '--target',str(p)],capture_output=True,text=True)
        self.assertEqual(cmd.returncode,2,cmd.stderr+cmd.stdout)
        self.assertEqual(json.loads(cmd.stdout)['status'],'UNVERIFIED')

    def test_original_policy_unmodified(self):
        # The policy is only referenced; the tests never rewrite its bytes.
        before=DEFAULT_POLICY.read_bytes()
        audit_candidate(self.target)
        self.assertEqual(before,DEFAULT_POLICY.read_bytes())

    def test_implemented_claim_does_not_force_semantic_pass(self):
        p=self.base/'claimed.zip'
        with zipfile.ZipFile(self.target) as z,zipfile.ZipFile(p,'w') as w:
            files={n:z.read(n) for n in z.namelist()}
        cn=next(n for n in files if n.endswith('/CONFIG.json'))
        manifest_name=next(n for n in files if n.endswith('/MANIFEST.json'))
        conf=json.loads(files[cn]);conf['operations']['run']='IMPLEMENTED_CLAIM'
        new=json.dumps(conf,ensure_ascii=False,indent=2).encode('utf8')
        files[cn]=new
        manifest=json.loads(files[manifest_name])
        import hashlib
        for item in manifest['files']:
            if item['path']=='CONFIG.json':
                item['sha256']=hashlib.sha256(new).hexdigest();item['bytes']=len(new)
        files[manifest_name]=json.dumps(manifest,ensure_ascii=False,indent=2).encode('utf8')
        with zipfile.ZipFile(p,'w') as z:
            for n,b in files.items():z.writestr(n,b)
        report=audit_candidate(p)
        self.assertEqual(report['status'],'UNVERIFIED')
        self.assertEqual(report['implementation']['result'],'UNVERIFIED')

if __name__=='__main__':unittest.main()
