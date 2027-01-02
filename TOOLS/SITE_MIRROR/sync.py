#!/usr/bin/env python3
"""Create a read-only GitHub Pages mirror of the five public GPT Novel Line sites.

No credentials, private Sites API, external writes, or model requests are used.
Canonical source bytes (TXT/JSON/ZIP etc.) are preserved. Published HTML is
adapted to static hosting; primary-source portable UI bundles are copied exactly.
"""
import argparse, concurrent.futures, hashlib, json, mimetypes, os, pathlib
import re, shutil, sys, subprocess, urllib.parse as U, urllib.request as R, urllib.error as E
import xml.etree.ElementTree as ET
from lxml import html, etree
from index_gate import REQUIRED_INDEXES, discovery_index_targets

HOSTS=json.loads(pathlib.Path(__file__).with_name('portable-hosts.json').read_text(encoding='utf-8'))
SLUGS=tuple(x['slug'] for x in HOSTS['sites'])
ORIGINS={x['primary']:x['slug'] for x in HOSTS['sites']}
ROOT=U.urlsplit(HOSTS['mirror_base']).path
SITE_KEYS={x['slug']:x['key'] for x in HOSTS['sites']}
ARCH=next(x['primary'] for x in HOSTS['sites'] if x['key']=='archive')
OPS=next(x['primary'] for x in HOSTS['sites'] if x['key']=='ops')
PORTABLE_ASSETS={
 OPS:('portable-ui-manifest.json','/portable-ui.js'),
 ARCH:('portable-archive-manifest.json','/portable-archive.js'),
}
def portable_config(url):
    p=U.urlsplit(url)
    origin=f'{p.scheme}://{p.netloc}'
    return {'schema':'GPT_NL_MIRROR_CONFIG_V1','mode':'mirror',
            'site':SITE_KEYS[ORIGINS[origin]],
            'roots':{SITE_KEYS[slug]:ROOT+slug for slug in SLUGS},
            'origins':{SITE_KEYS[slug]:source for source,slug in ORIGINS.items()}}

HDR={'User-Agent':'GPT-Novel-Line-Public-Standby-Mirror/1.0','Accept-Encoding':'identity'}
MAX_BYTES=80*1024*1024
MAX_FILES=10000
MAX_TOTAL=900*1024*1024
RETRY=1
# Git-first mode: every owned origin is served by a local build of SITE_SOURCE.
# Never fall back to the live GPT Sites when this mapping is present.
LOCAL_ORIGINS=json.loads(os.environ.get("GIT_SITE_ORIGINS","{}"))
if LOCAL_ORIGINS:
    if set(LOCAL_ORIGINS)!=set(ORIGINS):raise RuntimeError("incomplete Git-local origin map")
    if any(not re.fullmatch(r"http://127\.0\.0\.1:[0-9]{1,5}",v) for v in LOCAL_ORIGINS.values()):raise RuntimeError("invalid local origin")
def local_fetch_url(url):
    p=U.urlsplit(url);origin=f"{p.scheme}://{p.netloc}"
    if not LOCAL_ORIGINS:return url
    if origin in LOCAL_ORIGINS:return LOCAL_ORIGINS[origin]+p.path+("?" + p.query if p.query else "")
    if origin in LOCAL_ORIGINS.values():return url
    raise RuntimeError("Git-first fetch outside local builds")
class LocalRedirect(R.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        return super().redirect_request(req,fp,code,msg,headers,local_fetch_url(newurl))
LOCAL_OPENER=R.build_opener(R.ProxyHandler({}),LocalRedirect()) if LOCAL_ORIGINS else None
def sha(b):return hashlib.sha256(b).hexdigest()
def norm(url):
    p=U.urlsplit(url)
    origin=f'{p.scheme}://{p.netloc}'
    if origin not in ORIGINS:return None
    raw=U.unquote(p.path or '/')
    if any(x in ('..','.') for x in raw.split('/')) or '\\' in raw or '\0' in raw: return None
    path=U.quote(raw,safe='/!$&\'()+,;=@~-._')
    if path!='/' and path.endswith('/'):path=path.rstrip('/')
    return origin+path
def relpath(url):
    p=U.urlsplit(url);slug=ORIGINS[f'{p.scheme}://{p.netloc}']
    path=U.unquote(p.path).lstrip('/')
    if not path or not pathlib.PurePosixPath(path).suffix:return pathlib.PurePosixPath(slug,path,'index.html')
    return pathlib.PurePosixPath(slug,path)
def local_url(url):
    p=U.urlsplit(url);normed=norm(url)
    if not normed:return url
    path=relpath(normed);out=ROOT+U.quote(path.as_posix(),safe='/!$&\'()+,;=@~-._')
    if out.endswith('/index.html'):out=out[:-10]
    if p.query:out+='?'+p.query
    if p.fragment:out+='#'+p.fragment
    return out
def fetch(url):
    for i in range(RETRY+1):
        try:
            request=R.Request(local_fetch_url(url),headers=HDR)
            opener=LOCAL_OPENER.open if LOCAL_OPENER else R.urlopen
            with opener(request,timeout=35) as r:
                if LOCAL_ORIGINS:local_fetch_url(r.url)
                elif norm(r.url) is None:raise RuntimeError(f'outside owned origins: {r.url}')
                b=r.read(MAX_BYTES+1)
                if len(b)>MAX_BYTES:raise RuntimeError(f'file too large: {url}')
                return b,r.headers.get('Content-Type','').split(';')[0].strip(),r.headers.get('ETag'),r.headers.get('Last-Modified')
        except (E.HTTPError,E.URLError,TimeoutError) as e:
            if i==RETRY:raise
    raise AssertionError
def write(out,url,data):
    p=out/relpath(url);p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
def parse_html(b):
    return html.fromstring(b,parser=html.HTMLParser(encoding='utf-8',remove_comments=True))
def discover(doc,url):
    found=set()
    for e in doc.xpath('//*[@href or @src or @poster or @srcset]'):
        if e.tag in ('script',):continue
        if e.tag=='link' and 'modulepreload' in (e.get('rel') or ''):continue
        if e.tag=='link' and (e.get('rel') or '') in ('canonical','dns-prefetch','preconnect'):continue
        for attr in ('href','src','poster'):
            raw=e.get(attr)
            if raw and not raw.startswith(('#','mailto:','tel:','javascript:','data:')):
                u=norm(U.urljoin(url,raw))
                if u:found.add(u)
        if e.get('srcset'):
            for part in e.get('srcset').split(','):
                u=norm(U.urljoin(url,part.strip().split(' ')[0]))
                if u:found.add(u)
    for e in doc.xpath('//meta[@property="og:image" or @name="twitter:image"]'):
        n=norm(U.urljoin(url,e.get('content','')))
        if n:found.add(n)
    return found
def css_links(b,url):
    s=b.decode('utf-8','replace');out=set()
    for m in re.finditer(r'url\(\s*([\'"]?)([^\)\'"]+)\1\s*\)',s):
        a=norm(U.urljoin(url,m.group(2).strip()))
        if a:out.add(a)
    return out
def make_html(doc,url,out,known,portable_hashes=None):
    # Strip original server/client hydration: it is not portable to Pages.
    for e in doc.xpath('//script[not(@type="application/ld+json")]|//link[@rel="modulepreload"]|//link[@rel="preload" and @as="script"]'):
        e.drop_tree()
    head=doc.find('head');body=doc.find('body')
    if head is None or body is None:raise RuntimeError(f'not a full HTML document: {url}')
    for e in head.xpath('.//meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="robots"]'):
        e.drop_tree()
    etree.SubElement(head,'meta',name='robots',content='noindex,follow')
    # Retain original canonical provenance, do not register mirror in search.
    for e in doc.xpath('//*[@href or @src or @poster or @srcset]'):
        if e.tag=='link' and e.get('rel')=='canonical': continue
        for attr in ('href','src','poster'):
            raw=e.get(attr)
            if not raw or raw.startswith(('#','mailto:','tel:','javascript:','data:')):continue
            target=U.urljoin(url,raw); nu=norm(target)
            if nu and nu in known:e.set(attr,local_url(target))
            elif nu:
                # Never advertise a broken mirror URL; keep the explicit original.
                e.set(attr,target)
        if e.get('srcset'):
            pieces=[]
            for part in e.get('srcset').split(','):
                fields=part.strip().split()
                if not fields:continue
                target=U.urljoin(url,fields[0]);nu=norm(target)
                if nu in known:fields[0]=local_url(target)
                pieces.append(' '.join(fields))
            e.set('srcset',', '.join(pieces))
    # Neutral utility links in the footer; no duplicate/mirror banner.
    box=etree.Element('nav',{'class':'public-index','aria-label':'総合案内'})
    for label,href in [('総合玄関',ROOT),('公開資料・本文索引',ROOT+'mirror-index.html')]:
        a=etree.SubElement(box,'a',href=href);a.text=label
    footers=body.xpath('.//footer')
    (footers[-1] if footers else body).append(box)
    for e in doc.xpath('//button'):
        t=''.join(e.itertext()).strip()
        if ('コピー' in t or '共有' in t):continue
        if e.get('type')=='submit':e.set('disabled','disabled');continue
        # Dynamic controls unavailable on a server-free snapshot are explicit.
        e.set('disabled','disabled');e.set('title','この表示では操作できません。公開資料・本文索引を利用してください。')
    for e in doc.xpath('//input|//select|//textarea'):
        e.set('disabled','disabled')
    style=etree.SubElement(head,'style');style.text='.public-index{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 20px;padding:12px 16px;font-size:14px}.public-index a{text-decoration:underline;text-underline-offset:3px}.public-index a:focus-visible{outline:2px solid currentColor}'
    config=etree.SubElement(body,'script',id='gpt-nl-portable-config',type='application/json')
    config.text=json.dumps(portable_config(url),ensure_ascii=False,separators=(',',':'))
    # The public portable bundle is built from the original Site components.
    # It is copied byte-for-byte, never rewritten or reimplemented by the mirror.
    def portable_script(origin,asset):
        source=origin+asset
        digest=(portable_hashes or {}).get(source)
        # The version is the verified primary artifact SHA; browser/CDN caches
        # cannot combine newly mirrored HTML with a prior UI bundle.
        return local_url(source)+('?v='+digest if digest else '')
    etree.SubElement(body,'script',src=portable_script(OPS,'/portable-ui.js'),defer='defer')
    if url==ARCH+'/':
        etree.SubElement(body,'script',src=portable_script(ARCH,'/portable-archive.js'),defer='defer')
    write(out,url,etree.tostring(doc,encoding='utf-8',method='html',doctype='<!doctype html>'))
def page(title,body):
    return ('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>'+title+'</title><style>body{font:16px/1.65 system-ui,sans-serif;background:#f7f9fc;color:#20304b;margin:0}main{max-width:1000px;margin:auto;padding:36px 22px}a{color:#1356a5;overflow-wrap:anywhere}li{margin:7px 0}input{width:min(100%,550px);padding:12px;font:inherit}details{background:white;border:1px solid #d8e0eb;border-radius:8px;padding:12px 16px;margin:12px 0}summary{cursor:pointer;font-weight:700}.muted{color:#54647c}</style><main>'+body+'</main></html>').encode()
def esc(s):
    import html as h
    return h.escape(str(s),quote=True)
def index_pages(out,known,records,labels):
    from gateway import render
    (out/'index.html').write_bytes(render(HOSTS))
    (out/'gateway-icon.svg').write_bytes(pathlib.Path(__file__).with_name('gateway-icon.svg').read_bytes())
    # Search Console ownership proof supplied by the site owner; preserve exact 53 bytes.
    (out/'google0745a3033158a745.html').write_bytes(b'google-site-verification: google0745a3033158a745.html')
    by={s:[] for s in SLUGS}
    for url in sorted(known):
        p=U.urlsplit(url);s=ORIGINS[f'{p.scheme}://{p.netloc}']
        if p.path.startswith('/assets/') or p.path.endswith(('.css','.js','.woff2','.woff','.svg','.png','.jpg','.webp','.ico')):continue
        rec=records.get(url,{})
        title=rec.get('label') or U.unquote(p.path)
        by[s].append(f'<li><a href="{esc(local_url(url))}">{esc(title)}</a> <small class="muted">{esc(U.unquote(p.path))}</small></li>')
    body='<h1>公開資料・本文索引</h1><p><a href="'+ROOT+'">総合入口</a></p><label for="q">資料名・パスを検索</label><br><input id="q" type="search" placeholder="例：TS90、教育、検証"><p id="count"></p>'
    for s,l in by.items():body+=f'<details open><summary>{esc(labels[s])}（{len(l)}件）</summary><ul>'+''.join(l)+'</ul></details>'
    body+= '<script>const q=document.querySelector("#q");q.addEventListener("input",()=>{let c=0;const v=q.value.toLowerCase();for(const li of document.querySelectorAll("li")){li.hidden=!li.textContent.toLowerCase().includes(v);if(!li.hidden)c++;}document.querySelector("#count").textContent=c+"件";});</script>'
    (out/'mirror-index.html').write_bytes(page('公開資料・本文索引',body))
def sitemap_discovery(origin, xml):
    """Read canonical search sitemap plus the retained source-discovery map."""
    slug=ORIGINS[origin]
    prefix=HOSTS['mirror_base']+slug+'/'
    inputs=[xml]
    legacy=pathlib.Path(__file__).with_name('discovery')/(slug+'.xml')
    if legacy.is_file():inputs.append(legacy.read_bytes())
    result=set()
    for data in inputs:
        for e in ET.fromstring(data).iter():
            if not e.tag.endswith('}loc'):continue
            value=(e.text or '').strip()
            if value.startswith(prefix):
                value=origin+'/'+value[len(prefix):]
            n=norm(value)
            if n and n.startswith(origin+'/'):result.add(n)
    return result
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--repo',required=True);ap.add_argument('--out',required=True);ap.add_argument('--workers',type=int,default=12);ap.add_argument('--previous');ap.add_argument('--limit',type=int,default=0,help='diagnostic only; never publish');args=ap.parse_args()
    if not LOCAL_ORIGINS:raise RuntimeError("Git-only publication requires Git-local origins; live GPT Sites are retired")
    repo=pathlib.Path(args.repo).resolve();out=pathlib.Path(args.out).resolve()
    if out.exists():raise SystemExit('output must not exist')
    out.mkdir(parents=True)
    labels=dict(zip(SLUGS,('AIエージェント運用設計・教育','GPT小説執筆ライン','Runtime Public Archive','司書さん / BL90','AI画像生成・画像編集Runtime')))
    lookup={}
    # Only Git-tracked files, not node_modules or private build directories.
    for name in subprocess.check_output(['git','-C',str(repo),'ls-files','-z']).decode('utf-8').split('\0'):
        if not name:continue
        p=repo/name
        if p.is_file() and p.stat().st_size<=MAX_BYTES and not p.is_symlink():
            lookup.setdefault(sha(p.read_bytes()),p)
    # The archive has explicit per-file SHA-256; use Git content where identical.
    checksum_url=ARCH+'/runtime-checksum.json'
    checkb,*_=fetch(checksum_url);check=json.loads(checkb)
    expected={};records={};pre={checksum_url:(checkb,'application/json',None,None)}
    for a in check['archiveChecksums']:
        u=norm(ARCH+a['downloadPath']);expected[u]=a['downloadSha256'];records[u]={'label':a['name']+' | '+a['layer']+' | '+pathlib.PurePosixPath(a['downloadPath']).name}
    for a in check['fileChecksums']:
        if a.get('isText') and a.get('contentPath'):
            u=norm(ARCH+a['contentPath']);expected[u]=a['contentSha256'];records[u]={'label':a['displayPath']+' | '+a['runtimeLayer']}
    # Only five explicitly approved public hosts, discovered through their sitemaps
    # and their visible static links, may enter the mirror.
    # Bind the same-source UI artifacts to the primary build manifests before copying.
    for origin,(filename,asset) in PORTABLE_ASSETS.items():
        mu=origin+'/'+filename
        mb,mt,*_=fetch(mu)
        m=json.loads(mb)
        if m.get('schema')!='GPT_NL_PORTABLE_UI_V1' or m.get('asset')!=asset or not re.fullmatch(r'[0-9a-f]{64}',m.get('sha256','')) or not isinstance(m.get('bytes'),int):
            raise RuntimeError('invalid portable manifest '+mu)
        pre[mu]=(mb,mt,None,None)
        expected[origin+asset]=m['sha256']
    required_discovery=set(REQUIRED_INDEXES)
    wanted=set(expected)|set(pre)|{checksum_url}|required_discovery
    for origin in ORIGINS:
        u=origin+'/sitemap.xml';s,*_=fetch(u);pre[u]=(s,'application/xml',None,None);wanted.add(u)
        wanted.update(sitemap_discovery(origin,s))
        wanted.add(origin+'/')
    # Previous branch may be reused only when exact expected SHA matches.
    previous=pathlib.Path(args.previous) if args.previous else None
    done={};docs={};css={};failed={};gitcount=0;networkcount=0
    def get(url):
        if url in pre:return url,pre[url],False
        key=expected.get(url)
        if key:
            p=lookup.get(key)
            if p is not None:return url,(p.read_bytes(),mimetypes.guess_type(url)[0] or 'application/octet-stream',None,None),True
            if previous:
                p=previous/relpath(url)
                if p.is_file():
                    b=p.read_bytes()
                    if sha(b)==key:return url,(b,mimetypes.guess_type(url)[0] or 'application/octet-stream',None,None),False
        return url,fetch(url),False
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        while wanted:
            if len(done)+len(wanted)>MAX_FILES:raise RuntimeError('too many files')
            batch=sorted(wanted);wanted=set()
            if args.limit:batch=batch[:max(0,args.limit-len(done))]
            futures={pool.submit(get,u):u for u in batch}
            for f in concurrent.futures.as_completed(futures):
                u=futures[f]
                try:
                    _,(b,ct,*_),fromgit=f.result()
                    if u in expected and sha(b)!=expected[u]:raise RuntimeError('SHA-256 mismatch')
                    if ct=='text/html':
                        doc=parse_html(b);docs[u]=doc
                        records.setdefault(u,{})['label']=''.join(doc.xpath('//title/text()')).strip() or U.urlsplit(u).path
                        wanted.update(discover(doc,u))
                    elif ct=='text/css' or u.endswith('.css'):
                        css[u]=b;wanted.update(css_links(b,u))
                    else:write(out,u,b)
                    targets=discovery_index_targets(u,b)
                    required_discovery.update(targets);wanted.update(targets)
                    done[u]={'sha256':sha(b),'bytes':len(b),'source':'github' if fromgit else ('git_local_build' if LOCAL_ORIGINS else 'site_or_verified_cache'),'type':ct}
                    gitcount+=int(fromgit);networkcount+=int(not fromgit)
                except Exception as e:failed[u]=str(e)
            wanted.difference_update(done);wanted.difference_update(failed)
            print(f'progress {len(done)} files, {len(wanted)} discovered, {len(failed)} errors',flush=True)
            if args.limit and len(done)>=args.limit:break
    # Sitemaps/explicit checksums are required. Broken ordinary legacy asset
    # links are not silently relabeled as content; report and retain their origin.
    required=set(expected)|set(pre)|required_discovery
    for origin in ORIGINS:
        required.add(origin+'/')
        xml=pre[origin+'/sitemap.xml'][0]
        required.update(sitemap_discovery(origin,xml))
    missing=required-set(done)
    if (missing or failed) and not args.limit:
        print(json.dumps({'required_missing':sorted(missing),'failed':failed},ensure_ascii=False,indent=2),file=sys.stderr)
        # Never replace a good mirror with missing advertised content.
        if missing:raise RuntimeError(f'{len(missing)} required URLs unavailable')
    known=set(done)
    for u,d in docs.items():make_html(d,u,out,known,expected)
    for u,b in css.items():
        s=b.decode('utf-8','replace')
        def rewrite(m):
            a=U.urljoin(u,m.group(2).strip());return 'url("'+local_url(a)+'")' if norm(a) in known else m.group(0)
        s=re.sub(r'url\(\s*([\'"]?)([^\)\'"]+)\1\s*\)',rewrite,s);write(out,u,s.encode())
    index_pages(out,known,records,labels)
    (out/'.nojekyll').write_text('')
    (out/'robots.txt').write_text('User-agent: *\nAllow: /\n')
    # No mirror-side runtime implementation; the portable assets above are exact copies.
    # original data identifiers/checksums preserved; separate mirror map is explicit.
    (out/'mirror-manifest.json').write_text(json.dumps({'schema':'GPT_NOVEL_LINE_STATIC_MIRROR_v1','original_to_mirror':{u:dict(done[u],mirror_path=local_url(u)) for u in sorted(known)},'warnings':failed,'counts':{'published':len(done),'git_exact':gitcount,'network_or_cache':networkcount}},ensure_ascii=False,indent=2)+'\n')
    total=sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
    print(json.dumps({'files':len(done),'git_exact':gitcount,'html':len(docs),'warnings':len(failed),'size_bytes':total,'missing':len(missing)},ensure_ascii=False))
    if total>MAX_TOTAL:raise RuntimeError('mirror exceeds safe Pages size budget')
    if args.limit:raise SystemExit('diagnostic only; not deployable')
if __name__=='__main__':main()
