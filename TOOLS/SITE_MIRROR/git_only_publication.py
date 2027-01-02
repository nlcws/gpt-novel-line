"""Final Git-only display/index normalization; never alter source article or Runtime payloads."""
import hashlib,json,re
from pathlib import Path
from urllib.parse import urlsplit,urlunsplit,urljoin,unquote,parse_qsl,urlencode
from lxml import html,etree
from index_gate import BASE,PREFIX,ORIGINS,REQUIRED_INDEXES,URL_RE,path_for,own_source,sha
from sync import norm,relpath,local_url

OLD=re.compile('(?:'+'|'.join(re.escape(s) for s in ORIGINS)+r')(?=[:/\s"<>?#),;\]\}］」』、。]|$)')
def map_origins(text):
 return OLD.sub(lambda m:BASE+ORIGINS[m.group(0)],text)
def compact_sha(x):
 return hashlib.sha256(json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
def file_for_url(out,url):
 u=norm(url)
 if not u:return None
 p=out/relpath(u)
 return p if p.is_file() else None
def current_url(out,url):
 if file_for_url(out,url):return urljoin(BASE,local_url(url))
 u=urlsplit(url);origin=f'{u.scheme}://{u.netloc}'
 if origin in ORIGINS and ORIGINS[origin]=='gpt-novel-line-portal':
  # Resolve only recorded legacy redirects; do not guess a replacement.
  p=out/'gpt-novel-line-portal/portal-manifest.json'
  target=json.loads(p.read_text()).get('legacyIndexRedirects',{}).get(u.path.rstrip('/')) if p.is_file() else None
  if target:
   t=urljoin(origin+'/',target)
   if file_for_url(out,t):return urljoin(BASE,local_url(t))
   if t.startswith(BASE):
    f=out/unquote(urlsplit(t).path[len(PREFIX):]);f=f/'index.html' if f.is_dir() else f
    if f.is_file():return t
 return None
def index_check(out,check):
 p=out/'runtime-public-archive'
 bundle=json.loads((p/'runtime-bundle.json').read_text())
 index=json.loads((p/'runtime-index.json').read_text())
 archives={a['id']:a for a in index['archives']}
 files={f['id']:f for a in archives.values() for f in a['files']}
 assert check['bundleSha256']==compact_sha(bundle),'bundle digest mismatch'
 assert all(x['metadataSha256']==compact_sha(archives[x['id']]) for x in check['archiveChecksums']),'archive metadata checksum mismatch'
 assert all(x['metadataSha256']==compact_sha(files[x['fileId']]) for x in check['fileChecksums']),'file metadata checksum mismatch'
 return bundle,archives,files
def normalize_indexes(out,rows):
 changed=[]
 check_path=out/'runtime-public-archive/runtime-checksum.json'
 before=json.loads(check_path.read_text());index_check(out,before)
 hashes_before=[(x['id'],x['downloadSha256']) for x in before['archiveChecksums']]+[(x['fileId'],x.get('contentSha256')) for x in before['fileChecksums']]
 for u in sorted(REQUIRED_INDEXES):
  p=path_for(out,u);raw=p.read_bytes();s=raw.decode('utf-8')
  if not OLD.search(s):continue
  # These are operational discovery indexes, not archived RAW file payloads.
  rewritten=map_origins(s)
  p.write_bytes(rewritten.encode('utf-8'))
  changed.append(u)
 # The checksum file's metadata digests are compact UTF-8 JSON checksums.
 # Only index metadata can change; delivered source ZIP and text checksums are immutable.
 check=json.loads(check_path.read_text());idx=json.loads((out/'runtime-public-archive/runtime-index.json').read_text())
 bundle=json.loads((out/'runtime-public-archive/runtime-bundle.json').read_text())
 a={r['id']:r for r in idx['archives']};f={v['id']:v for r in a.values() for v in r['files']}
 check['bundleSha256']=compact_sha(bundle)
 for x in check['archiveChecksums']:x['metadataSha256']=compact_sha(a[x['id']])
 for x in check['fileChecksums']:x['metadataSha256']=compact_sha(f[x['fileId']])
 assert hashes_before==[(x['id'],x['downloadSha256']) for x in check['archiveChecksums']]+[(x['fileId'],x.get('contentSha256')) for x in check['fileChecksums']]
 check_path.write_text(json.dumps(check,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 index_check(out,check)
 for u in changed:
  p=path_for(out,u);r=rows[u];r['mirror_sha256']=sha(p);r['publication_transform']='git-only discovery URLs (source SHA retained)'
 return changed
def normalize_html(out,rows):
 changed=0;retired=0;moved=0
 for p in out.rglob('*.html'):
  raw=p.read_bytes()
  if b'.harmoniets.chatgpt.site' not in raw and b'chatgpt.site%2F' not in raw:continue
  doc=html.fromstring(raw,parser=html.HTMLParser(encoding='utf-8'));dirty=False
  for e in list(doc.iter()):
   if not isinstance(e.tag,str):continue
   for attr in ('href','src','poster','data-share-url','data-url','content'):
    v=e.get(attr)
    if not v:continue
    if norm(v):
     new=current_url(out,v)
     if new:
      e.set(attr,new);moved+=1;dirty=True
     elif e.tag in ('link','meta'):
      if e.getparent() is not None:e.drop_tree();retired+=1;dirty=True
      break
     else:
      e.attrib.pop(attr,None);e.set('title','旧GPT掲載先は公開終了（移植先なし）');retired+=1;dirty=True
    elif attr=='href' and urlsplit(v).netloc in ('x.com','twitter.com') and OLD.search(unquote(v)):
     purl=urlsplit(v);params=[];valid=True
     for k,val in parse_qsl(purl.query,keep_blank_values=True):
      if norm(val):
       new=current_url(out,val)
       if new is None:valid=False;break
       val=new
      elif OLD.search(val):val=map_origins(val)
      params.append((k,val))
     if valid:e.set(attr,urlunsplit((purl.scheme,purl.netloc,purl.path,urlencode(params),purl.fragment)));moved+=1
     else:e.attrib.pop(attr,None);e.set('title','旧共有先公開終了');retired+=1
     dirty=True
   # Preserve historical display text and original article data; fix metadata references only.
   if e.tag=='script' and e.get('type')=='application/ld+json' and e.text and OLD.search(e.text):
    e.text=map_origins(e.text);dirty=True
   if e.get('data-primary') is not None:
    e.attrib.pop('data-primary',None);dirty=True
  if dirty:
   p.write_bytes(etree.tostring(doc,encoding='utf-8',method='html',doctype='<!doctype html>'));changed+=1
 for u,r in rows.items():
  if r.get('type')=='text/html':r['mirror_sha256']=sha(out/relpath(u))
 return changed,moved,retired
def publish(out):
 out=Path(out);p=out/'mirror-manifest.json';manifest=json.loads(p.read_text());rows=manifest['original_to_mirror']
 changed=normalize_indexes(out,rows)
 h,m,r=normalize_html(out,rows)
 manifest['publication_mode']='github-pages-only';manifest['normalized_discovery_indexes']=changed
 manifest['legacy_display_origins']='historical routing identifiers only; not public hosting'
 p.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
 f=out/'START_HERE_MIRROR.txt';s=f.read_text();s=s.replace('元TXT・JSON・ZIPは原本のバイトを保持。HTML/CSSは表示用に変換した別物。sha256 は元ファイル、mirror_sha256 はミラー物。','配布原本ZIP・RAW本文TXTはバイト保持。現行公開索引のURLのみGitへ正規化し、索引チェックサムを再計算。HTML/CSSは表示用。sha256は旧ソース、mirror_sha256は現公開物。旧GPTドメインは来歴・対応表の識別子のみ。');f.write_text(s,encoding='utf-8')
 print(f'GIT_ONLY_NORMALIZED indexes={len(changed)} pages={h} links={m} retired_unavailable={r}')
def verify(out):
 out=Path(out);m=json.loads((out/'mirror-manifest.json').read_text())
 assert m['publication_mode']=='github-pages-only'
 rows=m['original_to_mirror'];count=0
 for u in sorted(REQUIRED_INDEXES):
  p=path_for(out,u);s=p.read_text(encoding='utf-8')
  assert not OLD.search(s),'retired origin in current index: '+u
  assert sha(p)==rows[u]['mirror_sha256'],'published index digest mismatch '+u
  for v in re.findall(r'https?://[^\s"<>\[\]()（）「」『』、。\\]+',s):
   t=own_source(v.rstrip('.,;'),u.split('/',3)[0]+'//'+u.split('/',3)[2])
   if t:
    assert path_for(out,t).is_file(),'missing canonical index target '+v
    count+=1
 index_check(out,json.loads((out/'runtime-public-archive/runtime-checksum.json').read_text()))
 root=html.fromstring((out/'index.html').read_bytes())
 assert not root.xpath('//*[@data-primary]') and not b'__nlc_probe' in (out/'index.html').read_bytes()
 for p in out.rglob('*.html'):
  raw=p.read_bytes()
  if b'.harmoniets.chatgpt.site' not in raw and b'chatgpt.site%2F' not in raw:continue
  d=html.fromstring(raw,parser=html.HTMLParser(encoding='utf-8'))
  for e in d.xpath('//*[@href or @src or @poster or @data-share-url or @data-url or @data-primary]'):
   for attr in ('href','src','poster','data-share-url','data-url','data-primary'):
    v=e.get(attr,'')
    assert not OLD.search(unquote(v)),'retired active link '+str(p.relative_to(out))+' '+attr
 print(f'GIT_ONLY_GATE=PASS index_targets={count} active legacy links=0')
