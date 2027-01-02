#!/usr/bin/env python3
"""Validate current public discovery indexes against the Git source and Pages artifact."""
import argparse,hashlib,json,pathlib,re,sys,xml.etree.ElementTree as ET
from urllib.parse import urlsplit,urljoin,unquote,quote
ROOT=pathlib.Path(__file__).resolve().parent
CONFIG=json.loads((ROOT/'portable-hosts.json').read_text(encoding='utf-8'))
BASE=CONFIG['mirror_base']; PREFIX=urlsplit(BASE).path
ORIGINS={x['primary']:x['slug'] for x in CONFIG['sites']}
BY_KEY={x['key']:x['primary'] for x in CONFIG['sites']}
BY_SLUG={v:k for k,v in ORIGINS.items()}
# Operational indexes only: don't crawl historical article prose or planned private material.
INDEX_PATHS={
 'ops':['ai.txt','llms.txt','index.txt','site-index.json','education-index.json','construction-index.json','articles/index.json'],
 'novel':['ai.txt','llms.txt','portal-manifest.json','works-index.json'],
 'archive':['START_HERE_ONLINE_RUNTIME.txt','llms.txt','online-runtime-manifest.txt','read-policy.txt','runtime-bundle.json','active-runtime-set.json','runtime-entrypoints.json','runtime-entrypoints.txt','runtime-index.json','runtime-index.txt','runtime-files.jsonl','content-map.json','runtime-checksum.json','runtime-family-catalog.json','runtime-family-catalog.txt','stable-release-20261230.json'],
 'librarian':['ai.txt','llms.txt','index.txt'],
 'image':['ai.txt','llms.txt','index.txt']}
REQUIRED_INDEXES={BY_KEY[k]+'/'+name for k,paths in INDEX_PATHS.items() for name in paths}
# These selected JSONs contain public discovery paths, not the entire runtime file payload.
DISCOVERY_JSON={'site-index.json','education-index.json','construction-index.json','articles/index.json','portal-manifest.json','works-index.json','runtime-family-catalog.json'}
LINK_FIELDS={'href','extraHref','page','text','article','zip','json','textsJson','textsText','textsPage','writingEngineVerificationExtractedPage','writingEngineVerificationExtractedIndex','writingEngineVerificationExtractedFilelist','activeIndexes','primaryRoutes','runtimeCommentaryPage','runtimeCommentaryCategory','helperRuntimePage'}
URL_RE=re.compile(r'https?://[^\s"<>\[\]()（）「」『』、。]+')
class Invalid(RuntimeError):pass
def need(ok,msg):
 if not ok:raise Invalid(msg)
def load(p):return json.loads(p.read_text(encoding='utf-8'))
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def own_source(raw,origin):
 if not isinstance(raw,str):return None
 p=urlsplit(urljoin(origin+'/',raw));host=f'{p.scheme}://{p.netloc}'
 path=unquote(p.path or '/')
 if host==urlsplit(BASE).scheme+'://'+urlsplit(BASE).netloc and path.startswith(PREFIX):
  tail=path[len(PREFIX):].split('/',1);host=BY_SLUG.get(tail[0]);path='/'+(tail[1] if len(tail)>1 else '')
  if host is None:return None # generated root files are checked separately
 if host not in ORIGINS:return None
 need(not any(x in ('.','..') for x in path.split('/')) and '\\' not in path and '\0' not in path,'unsafe index path')
 return host+quote(path.rstrip('/') or '/',safe='/!$&\'()+,;=@~-._')
def discovery_index_targets(url,data):
 if url not in REQUIRED_INDEXES:return set()
 p=urlsplit(url);origin=f'{p.scheme}://{p.netloc}';rel=p.path.lstrip('/')
 targets=set()
 def add(s):
  u=own_source(s,origin)
  if u:targets.add(u)
 if rel.endswith('.txt') and rel in {'ai.txt','llms.txt','index.txt','START_HERE_ONLINE_RUNTIME.txt','online-runtime-manifest.txt'}:
  for u in URL_RE.findall(data.decode('utf-8')):add(u.rstrip('.,;'))
 elif rel in DISCOVERY_JSON:
  obj=json.loads(data.decode('utf-8'))
  def visit(v,k=''):
   if isinstance(v,dict):
    for key,value in v.items():
     if key not in ("legacyIndexRedirects","preservedUnlistedIndex"):visit(value,key)
   elif isinstance(v,list):
    for x in v:visit(x,k)
   elif isinstance(v,str):
    if v.startswith(('https://','http://')) and not any(ch.isspace() for ch in v):add(v)
    elif k in LINK_FIELDS and v.startswith('/') and not v.startswith('//'):add(v)
  visit(obj)
 return targets
def path_for(out,u):
 p=urlsplit(u);origin=f'{p.scheme}://{p.netloc}';rel=unquote(p.path).lstrip('/')
 q=out/ORIGINS[origin]/rel
 return q if pathlib.PurePosixPath(rel).suffix else q/'index.html'
def assert_dateset_unique(values,label):
 need(len(values)==len(set(values)),label+' duplicate')
def verify_construction_index(repo,net,rows):
 ops=repo/'SITE_SOURCE/ai-agent-operations/public';c=load(ops/'construction-index.json');k=c['runtime'];shelf=c['skillRegistry']
 need(c['role']=='PUBLIC_DISCOVERY_ONLY','construction index authority')
 release=next((x for x in rows if x['series']=='KC90'),None)
 need(release and (k['archiveId'],k['filename'],k['sha256'],k['bytes'])==(release['id'],release['filename'],release['sha256'],release['bytes']),'KC90 distribution mismatch')
 need(net['topics']['construction']['index']==BY_KEY['ops']+'/construction-index.json','missing construction discovery')
 zero=c['zeroStart'];zp=ops/'kc90'/zero['filename']
 need(zero['zip']==BY_KEY['ops']+'/kc90/'+zero['filename'] and net['topics']['construction']['zeroStart']==zero['zip'],'KC90 zero start discovery mismatch')
 need(zp.is_file() and zp.stat().st_size==zero['bytes'] and hashlib.sha256(zp.read_bytes()).hexdigest()==zero['sha256'],'KC90 zero start ZIP mismatch')
 items=shelf['items'];need(shelf['total']==len(items),'construction item count mismatch')
 assert_dateset_unique([a['id'] for a in items],'construction ID')
 assert_dateset_unique([a['execution_label'] for a in items],'construction label')
 have={kind:sum(a['kind']==kind for a in items) for kind in ('line','stage','part','unit','chain')}
 need(shelf['counts']==have,'construction shelf counts mismatch')
 need(re.fullmatch(r'[0-9a-f]{40}',shelf['snapshotCommit']) is not None and re.fullmatch(r'[0-9a-f]{64}',shelf['sourceSHA256']) is not None,'construction snapshot identity')
 for a in items:
  need(a['verification'] in ('REGISTERED','MECHANICAL_TESTED','MANUAL_SKILL_TRIAL') and a['state'] in ('ACTIVE','RETIRED'),'construction proof state invalid')
  need(a['source'].startswith(shelf['repository']+'/blob/'+shelf['snapshotCommit']+'/components/') and a['source'].endswith('/'+a['id']+'/'+a['version']+'/entry.json'),'construction part reference mismatch')
def verify_source(repo):
 repo=pathlib.Path(repo);archive=repo/'SITE_SOURCE/runtime-public-archive/public'
 release=load(repo/'STABLE_RELEASE_20261230.json'); rows=release['archives']
 need(release['default_layer']=='0000','release default layer mismatch')
 need(release==load(archive/'stable-release-20261230.json'),'release JSON source copy mismatch')
 net=load(repo/'SITE_SOURCE/ai-agent-operations/public/site-index.json')
 dist=net['topics']['distribution']
 need(dist['defaultLayer']==release['default_layer'],'network default layer mismatch')
 need(dist['count']==len(rows),f'network release count {dist["count"]}, actual {len(rows)}')
 active_series={a['series'] for a in rows}
 need(not active_series.intersection(dist['absentCurrentStandalone']),'active release series listed as absent')
 verify_construction_index(repo,net,rows)
 need(set(ORIGINS)=={s['origin'].rstrip('/') for s in net['sites']} and len(net['sites'])==len(ORIGINS),'site network map mismatch')
 checks=load(archive/'runtime-checksum.json');index=load(archive/'runtime-index.json')
 entries=load(archive/'runtime-entrypoints.json')
 ids=[x['id'] for x in checks['archiveChecksums']]
 assert_dateset_unique(ids,'archives')
 idx={a['id']:a for a in index['archives']};chk={a['id']:a for a in checks['archiveChecksums']}
 need(len(idx)==len(index['archives']) and set(idx)==set(chk)=={a['id'] for a in entries['archives']},'archive ID cross-index mismatch')
 need(set(x['id'] for x in rows)=={a['id'] for a in checks['archiveChecksums'] if a['layer']=='0000'},'current release archive ID mismatch')
 for a in rows:
  k=chk[a['id']]
  need((a['site_path'],a['sha256'],a['bytes'])==(k['downloadPath'],k['downloadSha256'],k['downloadBytes']),'stable release checksum index mismatch: '+a['id'])
  p=repo/a['git_path'];need(p.is_file() and p.stat().st_size==a['bytes'] and sha(p)==a['sha256'],'Git ZIP mismatch: '+a['id'])
 for a in checks['archiveChecksums']:
  p=archive/a['downloadPath'].lstrip('/')
  need(p.is_file() and p.stat().st_size==a['downloadBytes'] and sha(p)==a['downloadSha256'],'archive ZIP mismatch: '+a['id'])
  q=idx[a['id']]
  need(all(a[k]==q[k] for k in ('layer','downloadPath','downloadSha256','downloadBytes')),'runtime-index checksum mismatch: '+a['id'])
 cm=load(archive/'content-map.json')['files'];fs=checks['fileChecksums']
 assert_dateset_unique([a['fileId'] for a in fs],'file checksums')
 need(len(cm)==len(fs) and {a['fileId'] for a in cm}=={a['fileId'] for a in fs},'content-map file ID mismatch')
 for a in fs:
  if a.get('isText') and a.get('contentPath'):
   p=archive/a['contentPath'].lstrip('/')
   need(p.is_file() and sha(p)==a['contentSha256'],'archive text mismatch: '+a['fileId'])
 # Public work index endpoints must have their exact corresponding source files.
 novel=repo/'SITE_SOURCE/gpt-novel-line-portal'
 works=load(novel/'app/site-data/works-index.json')['works']
 n=0
 for w in works:
  loc=w.get('localIndex') or {}
  for k in ('json','text','textsJson','textsText'):
   item=loc.get(k)
   if item:
    p=novel/'app/works/index-data'/w['slug']/pathlib.PurePosixPath(item).name
    need(p.is_file(),'work index missing: '+item);n+=1
 from article_library import read_source
 article_rows,article_assets=read_source(repo)
 print(f'ARTICLE_SOURCE_GATE=PASS articles={len(article_rows)} image_refs={len(article_assets)}')
 print(f'SOURCE_INDEX_GATE=PASS release={len(rows)} archives={len(ids)} texts={sum(bool(x.get("isText") and x.get("contentPath")) for x in fs)} work_indexes={n}')
 return len(rows)
def verify_built(out,repo=None):
 from lxml import html
 out=pathlib.Path(out);m=load(out/'mirror-manifest.json');rows=m['original_to_mirror']
 required=set(REQUIRED_INDEXES)
 for u in REQUIRED_INDEXES:
  p=path_for(out,u);need(p.is_file(),'missing declared discovery index: '+u)
  required.update(discovery_index_targets(u,p.read_bytes()))
 for u in sorted(required):
  need(u in rows and path_for(out,u).is_file(),'undelivered AI index target: '+u)
 # Cross-site human index must expose the same documents; static assets are excluded by design.
 human=html.fromstring((out/'mirror-index.html').read_bytes())
 human_paths={unquote(urlsplit(x).path) for x in human.xpath('//a/@href')}
 for u in sorted(required):
  p=urlsplit(u)
  if p.path.startswith('/assets/') or p.path.endswith(('.css','.js','.woff2','.woff','.svg','.png','.jpg','.webp','.ico')):continue
  need(unquote(urlsplit(rows[u]['mirror_path']).path) in human_paths,'human index missing target: '+u)
 release=load(out/'runtime-public-archive/stable-release-20261230.json')['archives']
 net=load(out/'ai-agent-operations/site-index.json')['topics']['distribution']
 need(net['count']==len(release),'built network release count mismatch')
 need(not {a['series'] for a in release}.intersection(net['absentCurrentStandalone']),'built active series listed absent')
 if repo:
  need(load(pathlib.Path(repo)/'STABLE_RELEASE_20261230.json')['archives']==release,'built stable release source mismatch')
 for p in [out/'llms.txt',out/'START_HERE_MIRROR.txt']:
  for u in URL_RE.findall(p.read_text(encoding='utf-8')):
   if u.startswith(BASE):
    q=out/unquote(urlsplit(u).path[len(PREFIX):]);q=q/'index.html' if q.is_dir() else q
    need(q.is_file(),'root AI index target missing: '+u)
 actual={};excluded=set()
 article_pages=set()
 if repo:
  from article_library import verify_built as verify_articles
  article_pages=verify_articles(repo,out)
 for u,r in rows.items():
  if r.get('type')!='text/html':continue
  p=path_for(out,u);doc=html.fromstring(p.read_bytes())
  canon=doc.xpath('//head//link[@rel="canonical"]/@href');robots=doc.xpath('//head//meta[@name="robots"]/@content')
  need(len(canon)==1 and len(robots)==1,'ambiguous metadata '+u)
  if robots==['index,follow']:
   expected=urljoin(BASE,r['mirror_path'])
   need(canon==[expected],'canonical mismatch '+u);actual.setdefault(ORIGINS[urlsplit(u).scheme+'://'+urlsplit(u).netloc],set()).add(expected)
  else:
   need(robots==['noindex,follow'] and (not canon[0].startswith(BASE) or canon[0] in article_pages),'unexpected noindex state '+u);excluded.add(urljoin(BASE,r['mirror_path']))
 def sitemap(p):
  urls=[x.text for x in ET.parse(p).getroot().findall('.//{*}loc')]
  assert_dateset_unique(urls,'sitemap '+str(p.name));return set(urls)
 rootdoc=html.fromstring((out/'index.html').read_bytes())
 need(rootdoc.xpath('//head//link[@rel="canonical"]/@href')==[BASE] and rootdoc.xpath('//head//meta[@name="robots"]/@content')==['index,follow'],'gateway canonical mismatch')
 all_pages={BASE}|set().union(*actual.values())|article_pages
 need(sitemap(out/'sitemap.xml')==all_pages,'root sitemap set mismatch')
 for slug in BY_SLUG:need(sitemap(out/slug/'sitemap.xml')==actual.get(slug,set()),'site sitemap mismatch '+slug)
 need(not excluded.intersection(all_pages),'external canonical page in sitemap')
 if CONFIG.get('display_preference')=='github-pages-only':
  from git_only_publication import verify
  verify(out)
 print(f'BUILT_INDEX_GATE=PASS declared_indexes={len(REQUIRED_INDEXES)} index_targets={len(required)} canonical_html={len(all_pages)} external_canonical={len(excluded)}')
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--repo');ap.add_argument('--out');a=ap.parse_args()
 if not a.repo and not a.out:ap.error('--repo or --out required')
 try:
  if a.repo:
   from warehouse_mount import mount
   with mount(a.repo) as view:
    verify_source(view.repo)
    if a.out:verify_built(a.out,view.repo)
  elif a.out:verify_built(a.out,None)
 except (Invalid,ValueError,KeyError,OSError,ET.ParseError, __import__('subprocess').CalledProcessError) as e:
  print('INDEX_GATE=STOP',str(e),file=sys.stderr);return 2
 return 0
if __name__=='__main__':sys.exit(main())
