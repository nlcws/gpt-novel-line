import json,tempfile,unittest
from pathlib import Path
from unittest.mock import patch
import index_gate as g
class IndexGateTests(unittest.TestCase):
 def test_text_index_owned_and_annotation(self):
  u=g.BY_KEY['librarian']+'/llms.txt';a=g.BY_KEY['archive']+'/downloads/a.zip'
  s=(a+'（補足）\nhttps://example.com/ignore\n'+g.BASE+'ai-agent-operations/education/').encode()
  self.assertEqual(g.discovery_index_targets(u,s),{a,g.BY_KEY['ops']+'/education'})
 def test_text_not_scanned_if_not_index(self):
  self.assertEqual(g.discovery_index_targets(g.BY_KEY['ops']+'/articles/raw.txt',b'https://ai-agent-operations.harmoniets.chatgpt.site/not-advertised'),set())
 def test_portal_relative_index_and_legacy(self):
  u=g.BY_KEY['novel']+'/portal-manifest.json'
  data={'activeIndexes':['/works/paradice/index.json','/works/paradice/index.txt'],'legacyIndexRedirects':{'/old':'/missing'},'preservedUnlistedIndex':['/hidden'],'plannedShelves':['/not-public']}
  self.assertEqual(g.discovery_index_targets(u,json.dumps(data).encode()),{g.BY_KEY['novel']+'/works/paradice/index.json',g.BY_KEY['novel']+'/works/paradice/index.txt'})
 def test_stale_release_count_stops(self):
  with tempfile.TemporaryDirectory() as d:
   r=Path(d);a=r/'SITE_SOURCE/runtime-public-archive/public';a.mkdir(parents=True);n=r/'SITE_SOURCE/ai-agent-operations/public';n.mkdir(parents=True)
   rel={'default_layer':'0000','archives':[{'series':'TS90'}]}
   for p in (r/'STABLE_RELEASE_20261230.json',a/'stable-release-20261230.json'):p.write_text(json.dumps(rel))
   (n/'site-index.json').write_text(json.dumps({'topics':{'distribution':{'defaultLayer':'0000','count':0,'absentCurrentStandalone':[]}}}))
   with self.assertRaisesRegex(g.Invalid,'network release count'):g.verify_source(r)
 def test_built_missing_discovery_target_stops(self):
  with tempfile.TemporaryDirectory() as d:
   r=Path(d);u=g.BY_KEY['novel']+'/llms.txt';p=g.path_for(r,u);p.parent.mkdir(parents=True);p.write_text(g.BY_KEY['novel']+'/works/paradice/index.json')
   (r/'mirror-manifest.json').write_text(json.dumps({'original_to_mirror':{u:{}}}))
   with patch.object(g,'REQUIRED_INDEXES',{u}):
    with self.assertRaisesRegex(g.Invalid,'undelivered AI index target'):g.verify_built(r)
 def test_construction_snapshot_count_stops(self):
  from copy import deepcopy
  source=Path(__file__).resolve().parents[2]
  complete=g.load(source/'SITE_SOURCE/ai-agent-operations/public/construction-index.json')
  rows=g.load(source/'STABLE_RELEASE_20261230.json')['archives']
  net=g.load(source/'SITE_SOURCE/ai-agent-operations/public/site-index.json')
  with tempfile.TemporaryDirectory() as d:
   r=Path(d);p=r/'SITE_SOURCE/ai-agent-operations/public/construction-index.json';p.parent.mkdir(parents=True)
   zero=complete['zeroStart'];zp=p.parent/'kc90'/zero['filename'];zp.parent.mkdir();zp.write_bytes((source/'SITE_SOURCE/ai-agent-operations/public/kc90'/zero['filename']).read_bytes())
   p.write_text(json.dumps(complete));g.verify_construction_index(r,net,rows)
   good=zp.read_bytes();zp.write_bytes(b'bad')
   with self.assertRaisesRegex(g.Invalid,'KC90 zero start ZIP mismatch'):g.verify_construction_index(r,net,rows)
   zp.write_bytes(good)
   broken=deepcopy(complete);broken['skillRegistry']['counts']['part']+=1;p.write_text(json.dumps(broken))
   with self.assertRaisesRegex(g.Invalid,'construction shelf counts mismatch'):g.verify_construction_index(r,net,rows)
 def test_root_generated_path_not_rediscovered(self):
  self.assertIsNone(g.own_source(g.BASE+'mirror-manifest.json',g.BY_KEY['ops']))
if __name__=='__main__':unittest.main()
