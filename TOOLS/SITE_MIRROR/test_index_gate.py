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
  rows=g.load(source/'SITE_SOURCE/runtime-public-archive/public/stable-release-20261230.json')['archives']
  net=g.load(source/'SITE_SOURCE/ai-agent-operations/public/site-index.json')
  with tempfile.TemporaryDirectory() as d:
   r=Path(d);p=r/'SITE_SOURCE/ai-agent-operations/public/construction-index.json';p.parent.mkdir(parents=True)
   zero=complete['zeroStart'];zp=p.parent/'kc90'/zero['filename'];zp.parent.mkdir();
   from warehouse_mount import mount
   with mount(source) as view:
    zp.write_bytes((view.repo/'SITE_SOURCE/ai-agent-operations/public/kc90'/zero['filename']).read_bytes())
   p.write_text(json.dumps(complete));g.verify_construction_index(r,net,rows)
   good=zp.read_bytes();zp.write_bytes(b'bad')
   with self.assertRaisesRegex(g.Invalid,'KC90 zero start ZIP mismatch'):g.verify_construction_index(r,net,rows)
   zp.write_bytes(good)
   broken=deepcopy(complete);broken['skillRegistry']['counts']['part']+=1;p.write_text(json.dumps(broken))
   with self.assertRaisesRegex(g.Invalid,'construction shelf counts mismatch'):g.verify_construction_index(r,net,rows)
 def test_root_generated_path_not_rediscovered(self):
  self.assertIsNone(g.own_source(g.BASE+'mirror-manifest.json',g.BY_KEY['ops']))
class ArticleGateTests(unittest.TestCase):
 def test_public_only_and_original_integrity(self):
  import article_library as a
  with tempfile.TemporaryDirectory() as d:
   r=Path(d);src=r/a.SRC;(src/'entries').mkdir(parents=True);(src/'images').mkdir()
   (src/'assets.json').write_text('{}')
   x={'id':'n123456789abc','title':'検査記事','series':'01_検査','published_at':'2027-01-02T09:00:00+09:00','status':'publish','origin_url':'https://note.com/gpt_novel_line/n/n123456789abc','body_html':'<p>本文</p>','attachments':[]}
   x['origin_html_sha256']=a.sha(x['body_html'].encode());f=src/'entries'/f"{x['id']}.json";f.write_text(json.dumps(x))
   self.assertEqual(len(a.read_source(r)[0]),1)
   for key,value,reason in [('status','draft','nonpublic'),('body_html','<p>改変</p>','SHA mismatch'),('origin_url','https://example.com','invalid source URL')]:
    y=dict(x);y[key]=value;f.write_text(json.dumps(y))
    with self.assertRaisesRegex(ValueError,reason):a.read_source(r)
   y=dict(x);y['body_html']='<script>alert(1)</script>';y['origin_html_sha256']=a.sha(y['body_html'].encode());f.write_text(json.dumps(y))
   with self.assertRaisesRegex(ValueError,'unsafe or unknown tag'):a.read_source(r)
 def test_full_article_publication_index(self):
  import article_library as a
  source=Path(__file__).resolve().parents[2]
  from warehouse_mount import mount
  with tempfile.TemporaryDirectory() as d,mount(source) as view:
   source=view.repo;out=Path(d);urls=a.build(source,out);verified=a.verify_built(source,out)
   self.assertEqual(urls,verified)
   self.assertEqual(len(urls),len(a.read_source(source)[0])+1)
   idx=a.load(out/'articles/index.json');self.assertEqual(idx['count'],len(urls)-1)
   missing=out/'articles'/idx['articles'][0]['id']/'body.txt';missing.unlink()
   with self.assertRaisesRegex(ValueError,'TXT missing'):a.verify_built(source,out)
class WarehouseGateTests(unittest.TestCase):
 def test_pin_and_path_rejection(self):
  import warehouse_mount as w
  good={'schema':'GNL_WAREHOUSE_LOCK_V1','repository':w.URL,'commit':'a'*40,'items':[{'path':'RUNTIME','warehouse_path':'RUNTIME','sha':'b'*40,'mode':'040000','type':'tree','files':1,'bytes':1}]}
  self.assertEqual(w.valid_lock(good),good['items'])
  from copy import deepcopy
  for change in ('repository','commit','path','sha','overlap'):
   bad=deepcopy(good)
   if change=='repository':bad[change]='https://example.org/other.git'
   elif change=='commit':bad[change]='main'
   elif change=='path':bad['items'][0]['path']='../private'
   elif change=='sha':bad['items'][0]['sha']='unverified'
   else:bad['items'].append(dict(bad['items'][0],path='RUNTIME/sub',warehouse_path='RUNTIME/sub'))
   with self.assertRaisesRegex(ValueError,'WAREHOUSE_STOP'):w.valid_lock(bad)
if __name__=='__main__':unittest.main()
