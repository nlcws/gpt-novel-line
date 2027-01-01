import hashlib,importlib.util,json,pathlib,tempfile,unittest,zipfile,shutil,sys
HERE=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('project_link',HERE/'runtime'/'project_link.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
def mkzip(path,interface,sid,namespace='KOUSEI_PROJECT',extra=None):
    files={'SHELF_IDENTITY.json':json.dumps({'interface':interface,'shelf_id':sid,'project_namespace':namespace}).encode('utf8')}
    for k,v in (extra or {}).items():files[k]=v
    m={'file_count':len(files),'files':[{'path':k,'sha256':hashlib.sha256(v).hexdigest(),'bytes':len(v)} for k,v in files.items()]}
    with zipfile.ZipFile(path,'w') as z:
        for k,v in files.items():z.writestr(k,v)
        z.writestr('MANIFEST.json',json.dumps(m))
class TestProjectLink(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.base=pathlib.Path(self.tmp.name);self.root=self.base/'runtime';self.root.mkdir();self.mount=self.base/'mount';self.mount.mkdir()
        (self.root/'RUNTIME_IDENTITY.json').write_text(json.dumps({'runtime_id':'EXAMPLE_ENGINE','role':'EXAMPLE_ROLE','interface_contracts':['EXAMPLE_INTERFACE']}))
        self.profile={'schema':'RUNTIME_PROJECT_CONTROL_V001','requires_runtime':{'runtime_id':'EXAMPLE_ENGINE','role':'EXAMPLE_ROLE','interface':'EXAMPLE_INTERFACE'},'control_interface':'EXAMPLE_CONTROL','project_namespace':'KOUSEI_PROJECT','required_shelves':[{'pattern':'021_EXAMPLE_v*.zip','interface':'EXAMPLE_SHELF','shelf_id':'EXAMPLE'}]}
        mkzip(self.mount/'000_KC.zip','EXAMPLE_CONTROL','CONTROL',extra={'CONTROL_PROFILE.json':json.dumps(self.profile).encode('utf8')})
        mkzip(self.mount/'021_EXAMPLE_v001.zip','EXAMPLE_SHELF','EXAMPLE')
    def check(self):return mod.assess(self.root,self.mount,'000_KC.zip')
    def test_good(self):self.assertEqual(self.check()['status'],'STRUCTURAL_PASS_CANDIDATE_ONLY')
    def test_missing_shelf_stops(self):
        (self.mount/'021_EXAMPLE_v001.zip').unlink();self.assertEqual(self.check()['status'],'STOP')
    def test_ambiguous_shelf_stops(self):
        shutil.copy2(self.mount/'021_EXAMPLE_v001.zip',self.mount/'021_EXAMPLE_v002.zip');self.assertEqual(self.check()['status'],'STOP')
    def test_runtime_mismatch_stops(self):
        (self.root/'RUNTIME_IDENTITY.json').write_text(json.dumps({'runtime_id':'NOT_EXAMPLE','role':'EXAMPLE_ROLE','interface_contracts':['EXAMPLE_INTERFACE']}));self.assertEqual(self.check()['status'],'STOP')
    def test_control_corruption_stops(self):
        with zipfile.ZipFile(self.mount/'000_KC.zip','a') as z:z.writestr('CORRUPTION','x')
        self.assertEqual(self.check()['status'],'STOP')
    def test_bad_shelf_identity_stops(self):
        mkzip(self.mount/'021_EXAMPLE_v001.zip','NOT_THIS','EXAMPLE');self.assertEqual(self.check()['status'],'STOP')
    def test_control_profile_missing_stops(self):
        mkzip(self.mount/'000_KC.zip','EXAMPLE_CONTROL','CONTROL');self.assertEqual(self.check()['status'],'STOP')
if __name__=='__main__':unittest.main()
