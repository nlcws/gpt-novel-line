import importlib.util
import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('kousei', HERE/'runtime/kousei.py')
mod=importlib.util.module_from_spec(spec)
sys.modules['kousei']=mod
spec.loader.exec_module(mod)


def zipmake(p, members=None):
    with zipfile.ZipFile(p,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for k,v in (members or {'README.md':'hello'}).items():z.writestr(k,v)
    return p

class BetaTest(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.base=Path(self.tmp.name)
        self.mount=self.base/'mount';self.mount.mkdir()
        self.policy=self.base/'policy';self.policy.mkdir()
        self.ref=self.policy/'REFERENCE.md';self.ref.write_text('USER PROVIDED INPUT\n',encoding='utf8')
        self.profile={'required_archives':['000_C.zip','021_G_*','PKDB_VOLUME_*'],
                      'reference_docs':['REFERENCE.md'],
                      'protected_root_ids':['000_C'],
                      'route_prefixes':['00_READ_FIRST/','00_START/','90_INDEX/'],
                      '_base':str(self.policy)}
        self.profile_path=self.policy/'profile.json'
        self.profile_path.write_text(json.dumps({k:v for k,v in self.profile.items() if not k.startswith('_')}),encoding='utf8')
        self.profile['_profile_path']=str(self.profile_path.resolve())
        zipmake(self.mount/'000_C.zip',{'00_READ_FIRST/README.md':'CONTROL'})
        zipmake(self.mount/'021_G_v001.zip',{'021_G_v001/00_START/START_HERE.md':'Use 021_G_*'})
        zipmake(self.mount/'PKDB_VOLUME_0001.zip',{'PKDB_VOLUME_0001/VOLUME_META.json':'{}'})

    def make_candidate(self,name='021_G_v002.zip'):
        return zipmake(self.base/name,{'021_G_v002/00_START/START_HERE.md':'NEW'})

    def request(self,current,candidate,extra=None,mode='DIFF_UPDATE',user_auth=None):
        request={'mode':mode,'changes':[{'current_archive':current,'candidate_archive':str(candidate),'reason':'smoke',**(extra or {})}]}
        if user_auth is not None:request['user_authorization']=user_auth
        p=self.base/'changes.json';p.write_text(json.dumps(request),encoding='utf8')
        return p

    def test_inspect_pass(self):
        self.assertEqual(mod.scan(self.mount,self.profile)['status'],'PASS')

    def test_inspect_sha_recorded(self):
        r=mod.scan(self.mount,self.profile)
        self.assertTrue(all(len(x['sha256'])==64 for x in r['archives']))

    def test_missing_shelf_stop(self):
        (self.mount/'PKDB_VOLUME_0001.zip').unlink()
        self.assertEqual(mod.scan(self.mount,self.profile)['status'],'STOP')

    def test_ambiguous_wildcard_stop(self):
        zipmake(self.mount/'021_G_v002.zip')
        codes=[x['code'] for x in mod.scan(self.mount,self.profile)['issues']]
        self.assertIn('SHELF_NOT_UNIQUE',codes)

    def test_missing_policy_stop(self):
        self.ref.unlink()
        codes=[x['code'] for x in mod.scan(self.mount,self.profile)['issues']]
        self.assertIn('REFERENCE_MISSING',codes)

    def test_detect_external_version_pin(self):
        (self.mount/'000_C.zip').unlink()
        zipmake(self.mount/'000_C.zip',{'00_READ_FIRST/START.md':'required: 021_G_v001.zip'})
        r=mod.audit_routing(self.mount,mod.scan(self.mount,self.profile),self.profile)
        self.assertEqual(r['status'],'WARN')
        self.assertEqual(len(r['findings']),1)

    def test_allow_self_version_in_route_docs(self):
        r=mod.audit_routing(self.mount,mod.scan(self.mount,self.profile),self.profile)
        self.assertEqual(r['findings'],[])

    def test_stage_version_bump(self):
        cand=self.make_candidate();r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        self.assertEqual(r['status'],'READY_FOR_USER_REVIEW')
        self.assertIn('000_C.zip',r['untouched_archives'])
        self.assertIn('PKDB_VOLUME_0001.zip',r['untouched_archives'])
        staged=mod.stage_candidate(r,self.base/'stage')
        self.assertEqual(staged['status'],'STAGED_CANDIDATE_ONLY')
        self.assertTrue((self.mount/'021_G_v001.zip').exists())
        self.assertFalse((self.mount/'021_G_v002.zip').exists())

    def test_reject_version_same(self):
        cand=self.make_candidate('021_G_v001.zip')
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        self.assertIn('RELEASE_VERSION_NOT_ADVANCED',[x['code'] for x in r['issues']])

    def test_reject_version_lower(self):
        cand=self.make_candidate('021_G_v000.zip')
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        self.assertEqual(r['status'],'STOP')

    def test_reject_id_change(self):
        cand=self.make_candidate('024_V_v010.zip')
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        self.assertIn('SHELF_ID_CHANGED',[x['code'] for x in r['issues']])

    def test_protected_control_needs_user_evidence(self):
        cand=zipmake(self.base/'000_C.zip',{'START.md':'updated'})
        r=mod.assess_change_set(self.mount,self.request('000_C.zip',cand),self.profile)
        self.assertIn('PROTECTED_ROOT_APPROVAL_MISSING',[x['code'] for x in r['issues']])

    def test_pkdb_needs_commit_evidence(self):
        cand=zipmake(self.base/'PKDB_VOLUME_0001.zip',{'META.json':'new'})
        r=mod.assess_change_set(self.mount,self.request('PKDB_VOLUME_0001.zip',cand),self.profile)
        self.assertIn('PKDB_COMMIT_EVIDENCE_MISSING',[x['code'] for x in r['issues']])

    def test_explicit_transfer_gate(self):
        cand=self.make_candidate()
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand,mode='MOUNT_TRANSFER'),self.profile)
        self.assertIn('TRANSFER_AUTHORIZATION_MISSING',[x['code'] for x in r['issues']])

    def test_transfer_with_evidence_still_candidate(self):
        cand=self.make_candidate()
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand,mode='MOUNT_TRANSFER',user_auth='EXPLICIT_MOUNT_TRANSFER'),self.profile)
        self.assertEqual(r['status'],'READY_FOR_USER_REVIEW')
        self.assertIn('Actual approval was not independently authenticated',r['not_verified'])

    def test_invalid_zip_stop(self):
        bad=self.base/'021_G_v002.zip';bad.write_text('not zip')
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',bad),self.profile,True)
        self.assertIn('ZIP_UNREADABLE',[x['code'] for x in r['issues']])

    def test_unsafe_member_stop(self):
        bad=zipmake(self.base/'021_G_v002.zip',{'../escape.txt':'boom'})
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',bad),self.profile)
        self.assertIn('ZIP_UNSAFE_MEMBER',[x['code'] for x in r['issues']])

    def test_stage_never_overwrites(self):
        cand=self.make_candidate();r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        stage=self.base/'stage';stage.mkdir();(stage/'marker').write_text('keep')
        out=mod.stage_candidate(r,stage)
        self.assertEqual(out['status'],'STOP')
        self.assertEqual((stage/'marker').read_text(),'keep')

    def test_reject_stage_for_stop_report(self):
        out=mod.stage_candidate({'status':'STOP'},self.base/'stage')
        self.assertEqual(out['status'],'STOP')
        self.assertFalse((self.base/'stage').exists())

    def test_plan_rejects_ambiguous_mount(self):
        zipmake(self.mount/'021_G_v005.zip')
        cand=self.make_candidate()
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        self.assertEqual(r['status'],'STOP')
        self.assertIn('SHELF_NOT_UNIQUE',[x['code'] for x in r['issues']])

    def test_no_stage_into_active_mount(self):
        cand=self.make_candidate()
        r=mod.assess_change_set(self.mount,self.request('021_G_v001.zip',cand),self.profile)
        out=mod.stage_candidate(r,self.mount/'new_versions')
        self.assertEqual(out['status'],'STOP')
        self.assertFalse((self.mount/'new_versions').exists())

    def test_story_pack_not_false_version_pin(self):
        (self.mount/'000_C.zip').unlink()
        zipmake(self.mount/'000_C.zip',{'00_READ_FIRST/START.md':'PARADICE_EP013-020_STORY_PACK_v001.zip'})
        r=mod.audit_routing(self.mount,mod.scan(self.mount,self.profile),self.profile)
        self.assertEqual(r['findings'],[])

    def test_missing_required_inner_member_stop(self):
        self.profile['required_members']={'021_G_*':['*/00_START/PROJECT_HANDOFF.md']}
        r=mod.scan(self.mount,self.profile)
        self.assertEqual(r['status'],'STOP')
        self.assertIn('REQUIRED_MEMBER_MISSING',[x['code'] for x in r['issues']])

    def test_no_expected_live_counts_in_engine(self):
        txt=(HERE/'runtime/kousei.py').read_text(encoding='utf8')
        self.assertNotIn('133',txt)
        self.assertNotIn('PARADICE',txt)

if __name__=='__main__': unittest.main(verbosity=2)
