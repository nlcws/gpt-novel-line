import hashlib,json,sys,tempfile,unittest,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'runtime'))
from audit_gate import audit_candidate,DEFAULT_POLICY
from robustness import independent_audit
class PackageManifestConventions(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.addCleanup(self.t.cleanup);self.p=Path(self.t.name)/'case.zip'
 def make(self,root='WRAP/',name='updated_manifest.json',extra=False,duplicate=False,bad_count=False):
  items={'payload.txt':b'proof','reference/MANIFEST.json':b'{"reference":true}'}
  records=[{'path':n,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()} for n,b in items.items()]
  m={'files':records,'file_count_excluding_updated_manifest':len(records)+int(bad_count)}
  with zipfile.ZipFile(self.p,'w') as z:
   if root:z.writestr(root,b'')
   z.writestr(root+'reference/',b'');z.writestr(root+'test/',b'')
   for n,b in items.items():z.writestr(root+n,b)
   z.writestr(root+name,json.dumps(m))
   if extra:z.writestr(root+'untracked.txt',b'extra')
   if duplicate:z.writestr(root+'MANIFEST.json',json.dumps(m))
 def test_wrapper_updated_manifest_with_dirs(self):
  self.make();a=audit_candidate(self.p);self.assertEqual(a['canary']['result'],'DETECTED');self.assertEqual(a['status'],'UNVERIFIED')
 def test_root_updated_manifest(self):
  self.make(root='');self.assertEqual(audit_candidate(self.p)['canary']['result'],'DETECTED')
 def test_unlisted_payload(self):
  self.make(extra=True);self.assertEqual(audit_candidate(self.p)['status'],'FAIL')
 def test_ambiguous_manifest(self):
  self.make(duplicate=True);self.assertEqual(audit_candidate(self.p)['status'],'FAIL')
 def test_count_mismatch(self):
  self.make(bad_count=True);self.assertEqual(audit_candidate(self.p)['status'],'FAIL')
 def test_root_legacy_manifest_dirs(self):
  self.make(root='',name='MANIFEST.json');self.assertEqual(audit_candidate(self.p)['canary']['result'],'DETECTED')
if __name__=='__main__':unittest.main()
