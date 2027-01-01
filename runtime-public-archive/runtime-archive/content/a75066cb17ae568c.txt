import copy
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'runtime'))
import kousei


def make_zip(p, data):
    with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('SOURCE.md',data)
    return p


class PlanStageProvenanceTest(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory();self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.mount=self.root/'source_mount';self.mount.mkdir()
        self.profiles=self.root/'policies';self.profiles.mkdir()
        (self.profiles/'REFERENCE.md').write_text('project-local reference')
        self.profile_path=self.profiles/'profile.json'
        self.profile={'required_archives':['000_C.zip','021_G_*','PKDB_VOLUME_*'],
                      'reference_docs':['REFERENCE.md'],'protected_root_ids':['000_C']}
        self.write_profile()
        self.changes_path=self.root/'change_set.json'
        make_zip(self.mount/'000_C.zip','control')
        make_zip(self.mount/'021_G_v001.zip','source-old')
        make_zip(self.mount/'PKDB_VOLUME_0001.zip','DB-current')
        self.candidate=make_zip(self.root/'021_G_v002.zip','source-new')
        self.write_change('021_G_v001.zip',self.candidate)

    def write_profile(self):
        self.profile_path.write_text(json.dumps(self.profile))

    def write_change(self,current,candidate,mode='DIFF_UPDATE',authorization=None,entry_extra=None):
        data={'mode':mode,'changes':[{'current_archive':current,'candidate_archive':str(candidate),
                                     **(entry_extra or {})}]}
        if authorization:data['user_authorization']=authorization
        self.changes_path.write_text(json.dumps(data))

    def plan(self):
        return kousei.assess_change_set(self.mount,self.changes_path,
                     kousei._read_plan_profile(self.profile_path))

    def stage(self,report):
        return kousei.stage_candidate(report,self.root/'staged')

    def assertStopNoOutput(self,report,reason=None):
        result=self.stage(report)
        self.assertEqual(result['status'],'STOP',result)
        if reason:self.assertIn(reason,result['reason'])
        self.assertFalse((self.root/'staged').exists())
        self.assertEqual(kousei.sha256_file(self.mount/'021_G_v001.zip'),self.old_sha)

    def test_valid_stage_rechecks_but_never_updates_mount(self):
        r=self.plan();self.assertEqual(r['status'],'READY_FOR_USER_REVIEW')
        self.assertEqual(r['plan_binding']['schema'],'KOSEI_PLAN_BINDING_v001')
        original_old=kousei.sha256_file(self.mount/'021_G_v001.zip')
        out=self.stage(r)
        self.assertEqual(out['status'],'STAGED_CANDIDATE_ONLY',out)
        self.assertEqual(out['plan_recheck'],'PASS_LOCAL_MECHANICAL_ONLY')
        self.assertEqual(kousei.sha256_file(self.mount/'021_G_v001.zip'),original_old)
        self.assertFalse((self.mount/'021_G_v002.zip').exists())
        self.assertEqual(kousei.sha256_file(self.root/'staged'/'021_G_v002.zip'),kousei.sha256_file(self.candidate))

    def test_handwritten_ready_without_binding_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report={'status':'READY_FOR_USER_REVIEW','source_mount':str(self.mount),
                'mode':'MOUNT_TRANSFER','changes':[{'current':'000_C.zip','candidate':str(self.candidate),
                'old_sha256':kousei.sha256_file(self.mount/'000_C.zip'),
                'candidate_sha256':kousei.sha256_file(self.candidate)}]}
        self.assertStopNoOutput(report,'PLAN_BINDING_REQUIRED')

    def test_old_unbound_report_stops_even_if_otherwise_valid(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();report.pop('plan_binding')
        self.assertStopNoOutput(report,'PLAN_BINDING_REQUIRED')

    def test_forged_approval_field_in_assessment_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();report['mode']='MOUNT_TRANSFER'
        self.assertStopNoOutput(report,'PLAN_ASSESSMENT_HASH_MISMATCH')

    def test_tampered_plan_binding_digest_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();report['plan_binding']['assessment_sha256']='0'*64
        self.assertStopNoOutput(report,'PLAN_ASSESSMENT_HASH_MISMATCH')

    def test_profile_change_after_plan_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan()
        self.profile['protected_root_ids']=[];self.write_profile()
        self.assertStopNoOutput(report,'PLAN_INPUT_CHANGED')

    def test_change_set_change_after_plan_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan()
        data=json.loads(self.changes_path.read_text());data['user_authorization']='EXPLICIT_MOUNT_TRANSFER'
        self.changes_path.write_text(json.dumps(data))
        self.assertStopNoOutput(report,'PLAN_INPUT_CHANGED')

    def test_reference_doc_change_after_plan_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();(self.profiles/'REFERENCE.md').write_text('updated reference')
        self.assertStopNoOutput(report,'PLAN_MOUNT_OR_REFERENCES_CHANGED')

    def test_untouched_shelf_change_after_plan_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();make_zip(self.mount/'PKDB_VOLUME_0001.zip','new-DB')
        self.assertStopNoOutput(report,'PLAN_MOUNT_OR_REFERENCES_CHANGED')

    def test_missing_plan_input_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();self.changes_path.unlink()
        self.assertStopNoOutput(report,'PLAN_INPUT_MISSING_OR_UNSAFE')

    def test_candidate_changed_after_plan_stops(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        report=self.plan();make_zip(self.candidate,'other candidate')
        self.assertStopNoOutput(report,'PLAN_RECHECK_MISMATCH')

    def test_source_changed_after_plan_stops(self):
        report=self.plan();make_zip(self.mount/'021_G_v001.zip','changed old')
        out=self.stage(report);self.assertEqual(out['status'],'STOP')
        self.assertFalse((self.root/'staged').exists())

    def test_unauthorized_transfer_cannot_stage(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        self.write_change('021_G_v001.zip',self.candidate,mode='MOUNT_TRANSFER')
        report=self.plan();self.assertEqual(report['status'],'STOP')
        self.assertStopNoOutput(report,'Assessment has blocking issues')

    def test_unauthorized_root_cannot_stage(self):
        self.old_sha=kousei.sha256_file(self.mount/'021_G_v001.zip')
        root_candidate=make_zip(self.root/'000_C.zip','new control')
        self.write_change('000_C.zip',root_candidate)
        report=self.plan();self.assertEqual(report['status'],'STOP')
        self.assertIn('PROTECTED_ROOT_APPROVAL_MISSING',[x['code'] for x in report['issues']])
        self.assertStopNoOutput(report)

    def test_plan_profile_memory_differs_from_disk_stops(self):
        report=kousei._read_plan_profile(self.profile_path)
        report['protected_root_ids']=[]
        assessment=kousei.assess_change_set(self.mount,self.changes_path,report)
        self.assertEqual(assessment['status'],'STOP')
        self.assertIn('PLAN_PROFILE_CONTEXT_MISMATCH',[x['code'] for x in assessment['issues']])

    def test_user_grant_string_is_not_cryptographic_proof(self):
        self.write_change('021_G_v001.zip',self.candidate,mode='MOUNT_TRANSFER',authorization='EXPLICIT_MOUNT_TRANSFER')
        r=self.plan();self.assertEqual(r['status'],'READY_FOR_USER_REVIEW')
        out=self.stage(r)
        self.assertEqual(out['status'],'STAGED_CANDIDATE_ONLY')
        self.assertIn('Actual approval was not independently authenticated',r['not_verified'])

    def test_cli_plan_stage_positive_and_rejection(self):
        cli=BASE/'runtime/kousei.py'
        assessment=self.root/'plan.json'
        cp=subprocess.run([sys.executable,str(cli),'plan','--mount-dir',str(self.mount),
                           '--profile',str(self.profile_path),'--change-set',str(self.changes_path),
                           '--output',str(assessment)],capture_output=True,text=True)
        self.assertEqual(cp.returncode,0,cp.stdout+cp.stderr)
        staged=self.root/'staged'
        res=subprocess.run([sys.executable,str(cli),'stage','--assessment',str(assessment),'--dest',str(staged)],
                           capture_output=True,text=True)
        self.assertEqual(res.returncode,0,res.stdout+res.stderr)
        self.assertEqual(json.loads(res.stdout)['status'],'STAGED_CANDIDATE_ONLY')


if __name__=='__main__':unittest.main()
