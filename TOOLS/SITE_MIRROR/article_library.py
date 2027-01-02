"""Git-native article source and reproducible static publication. No database or network."""
from pathlib import Path
import json,hashlib,re,html as stdhtml,shutil
from urllib.parse import urlencode,urlsplit
from datetime import datetime
from email.utils import format_datetime
from collections import defaultdict
from lxml import html,etree
BASE=json.loads(Path(__file__).with_name('portable-hosts.json').read_text())['mirror_base']
ROOT=BASE+'articles/'
SRC='SITE_SOURCE/article-library'
TAGS={'div','p','strong','br','li','h2','h3','a','hr','figure','figcaption','ul','blockquote','img','pre','code','ol','em','h4','table','thead','tbody','tr','th','td','span','b','i'}
ATTRS={'name','id','href','target','rel','src','alt','width','height','title'}
def sha(b):return hashlib.sha256(b).hexdigest()
def load(p):return json.loads(p.read_text(encoding='utf-8'))
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def require(ok,msg):
 if not ok:raise ValueError(msg)
def read_source(repo):
 src=Path(repo)/SRC
 records=[load(p) for p in sorted((src/'entries').glob('*.json'))]
 assets=load(src/'assets.json');ids=set();refs=set()
 require(records,'empty article source')
 for r in records:
  id=r['id'];require(re.fullmatch(r'(?:n[0-9a-f]{12}|a[0-9]{8}-[0-9]{3})',id) and id not in ids and (src/'entries'/f'{id}.json').exists(),'invalid or duplicate article id')
  ids.add(id);require(r['status']=='publish','nonpublic article: '+id)
  require(r['title'].strip() and re.fullmatch(r'\d{2}_.+',r['series']) and datetime.fromisoformat(r['published_at']).tzinfo is not None,'invalid article metadata')
  if r.get('origin_url'):
   require(r['origin_url']=='https://note.com/gpt_novel_line/n/'+id,'invalid source URL')
   require(sha(r['body_html'].encode())==r['origin_html_sha256'],'original source SHA mismatch')
  doc=html.fragment_fromstring(r['body_html'],create_parent='div')
  for e in doc.iter():
   require(isinstance(e.tag,str) and e.tag in TAGS,'unsafe or unknown tag '+str(e.tag))
   require(set(e.attrib)<=ATTRS,'unsafe or unknown attributes '+str(e.attrib))
   if e.get('href'):require(urlsplit(e.get('href')).scheme in ('https','http') or e.get('href').startswith('#'),'unsafe article link')
   if e.tag=='img':
    u=e.get('src');require(u in assets,'unknown source image '+str(u));refs.add(u)
  for a in r.get('attachments',[]):
   path=a.get('existing_public_path')
   if path:
    require(path.startswith('/gpt-novel-line/') and '..' not in path.split('/'),'invalid attachment path')
    rel=path[len('/gpt-novel-line/'):].split('/',1)
    f=Path(repo)/'SITE_SOURCE'/rel[0]/'public'/rel[1];require(f.is_file() and sha(f.read_bytes())==a['sha256'],'attachment SHA mismatch')
 require(refs==set(assets),'unreferenced image in public article source')
 files={a['file']:a for a in assets.values()}
 require(set(files)=={p.name for p in (src/'images').glob('*.webp')},'asset manifest mismatch')
 for name,a in files.items():
  b=(src/'images'/name).read_bytes();require(name==a['sha256']+'.webp' and sha(b)==a['sha256'] and len(b)==a['bytes'],'image integrity mismatch')
 return records,assets
def esc(s):return stdhtml.escape(str(s),quote=True)
def series_name(s):return s.split('_',1)[1]
def article_url(id):return ROOT+id+'/'
def title_date(r):return r['published_at'][:10]
def text_body(doc):
 for e in doc.xpath('.//br'):e.tail='\n'+(e.tail or '')
 for e in doc.xpath('.//p|.//h2|.//h3|.//li|.//figcaption|.//pre|.//blockquote'):e.tail='\n'+(e.tail or '')
 return doc.text_content().strip()
def doc_body(r,assets,ids):
 doc=html.fragment_fromstring(r['body_html'],create_parent='div')
 for e in doc.xpath('.//a[@href]'):
  v=e.get('href');m=re.fullmatch(r'https://note\.com/gpt_novel_line/n/(n[0-9a-f]{12})(#[^\s]*)?',v)
  if m and m.group(1) in ids:e.set('href',article_url(m.group(1))+(m.group(2) or ''))
  if e.get('target')=='_blank':e.set('rel','noopener noreferrer')
 for e in doc.xpath('.//img'):
  a=assets[e.get('src')];e.set('src',ROOT+'assets/'+a['file']);e.set('loading','lazy');e.set('decoding','async')
  if not e.get('alt'):e.set('alt','')
 toc=[]
 for idx,e in enumerate(doc.xpath('.//h2|.//h3'),1):
  id=e.get('id') or 'heading-'+str(idx);e.set('id',id);toc.append((id,e.text_content(),e.tag))
 return doc,toc
def page(title,description,canonical,body,og=None):
 img=f'<meta property="og:image" content="{esc(og)}"><meta name="twitter:card" content="summary_large_image">' if og else ''
 return f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}｜GPT Novel Line</title><meta name="description" content="{esc(description)}"><link rel="canonical" href="{esc(canonical)}"><meta name="robots" content="index,follow"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(description)}"><meta property="og:url" content="{esc(canonical)}">{img}<link rel="icon" href="{BASE}gateway-icon.svg"><link rel="alternate" type="application/rss+xml" title="GPT Novel Line 記事" href="{ROOT}feed.xml"><link rel="stylesheet" href="{ROOT}articles.css"></head><body><header><div class="bar"><a class="brand" href="{BASE}">GPT NOVEL LINE</a><nav><a href="{ROOT}">記事・資料庫</a><a href="{BASE}ai-agent-operations/education/">教育</a><a href="{BASE}runtime-public-archive/">Runtime</a><a href="{ROOT}feed.xml">RSS</a></nav></div></header>{body}<footer><div><a href="{BASE}">総合玄関</a> · <a href="{BASE}ai-agent-operations/public-release-policy/">公開・利用方針</a> · <a href="{ROOT}llms.txt">AI向け記事索引</a> · <a href="https://github.com/nlcws/gpt-novel-line/tree/main/{SRC}">編集正本（Git）</a></div></footer><script src="{ROOT}articles.js" defer></script></body></html>'''
def write(p,s):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(s,encoding='utf-8')
def build(repo,out):
 records,assets=read_source(repo);out=Path(out);d=out/'articles';d.mkdir(parents=True,exist_ok=True)
 src=Path(repo)/SRC;ids={r['id'] for r in records};groups=defaultdict(list);index=[];search=[];urls={ROOT};record_map={}
 for name in ('articles.css','articles.js'):shutil.copy2(src/name,d/name)
 (d/'assets').mkdir(exist_ok=True)
 for p in (src/'images').glob('*.webp'):shutil.copy2(p,d/'assets'/p.name)
 for r in sorted(records,key=lambda r:(r['published_at'],r['id']),reverse=True):
  id=r['id'];url=article_url(id);urls.add(url);groups[r['series']].append(r)
  doc,toc=doc_body(r,assets,ids)
  original=html.fragment_fromstring(r['body_html'],create_parent='div')
  text=text_body(original);require(doc.text_content().strip()==html.fragment_fromstring(r['body_html'],create_parent='div').text_content().strip(),'article text changed '+id)
  desc=' '.join(text.split())[:150];img=next(iter(doc.xpath('.//img/@src')),None)
  original_link=f'<a href="{esc(r["origin_url"])}" target="_blank" rel="noopener">NOTE原掲載（来歴）↗</a>' if r.get('origin_url') else ''
  toc_html='<details class="toc"><summary>この記事の目次</summary><ol>'+''.join(f'<li class="{tag}"><a href="#{esc(key)}">{esc(label)}</a></li>' for key,label,tag in toc)+'</ol></details>' if toc else ''
  share='https://x.com/intent/tweet?'+urlencode({'text':r['title'],'url':url})
  at=r.get('attachments',[]);matches=[a for a in at if a['existing_public_path']]
  attach=''
  if at:
   attach='<section class="attachments"><h2>原掲載の添付資料</h2>'
   if matches:attach+='<ul>'+''.join(f'<li><a href="{esc(a["existing_public_path"])}">{esc(a["existing_public_path"].rsplit("/",1)[-1])}</a>（公開棚とSHA-256一致）</li>' for a in matches)+'</ul>'
   if len(matches)<len(at):attach+=f'<p>その他の添付 {len(at)-len(matches)} 件はNOTE原掲載からご確認ください。旧版資料のため現行配布物とは区別しています。</p>'
   attach+='</section>'
  body=f'''<main class="reading"><div class="bread"><a href="{ROOT}">記事・資料庫</a> / <a href="{ROOT}#series-{esc(r['series'][:2])}">{esc(series_name(r['series']))}</a></div><article><div class="meta">{esc(series_name(r['series']))} · <time datetime="{esc(r['published_at'])}">{title_date(r)}</time></div><h1>{esc(r['title'])}</h1><div class="actions">{original_link}<a href="{url}body.txt">本文TXT</a><a href="{esc(share)}" target="_blank" rel="noopener">Xで共有</a><button data-copy="{esc(r['title']+'\n'+url)}">紹介文をコピー</button><span role="status"></span></div>{toc_html}<div class="prose">{''.join(html.tostring(e,encoding='unicode',method='html') for e in doc)}</div>{attach}</article><a class="back" href="{ROOT}">← 記事一覧へ</a></main>'''
  # Root text of WXR body is normally empty; preserve any source leading text.
  if doc.text:body=body.replace('<div class="prose">','<div class="prose">'+esc(doc.text),1)
  write(d/id/'index.html',page(r['title'],desc,url,body,img))
  write(d/id/'body.txt',r['title']+'\n公開日 '+r['published_at']+'\n'+('原掲載 '+str(r['origin_url'])+'\n' if r.get('origin_url') else '')+'\n'+text+'\n')
  meta={k:r[k] for k in ('id','title','series','published_at','status')};meta.update({'url':url,'text':url+'body.txt','origin_url':r.get('origin_url'),'source_html_sha256':r.get('origin_html_sha256'),'description':desc,'cover':img})
  index.append(meta);search.append({'id':id,'text':text});record_map[id]=meta
 sections=[]
 for g,items in sorted(groups.items()):
  links=''.join(f'<li data-id="{r["id"]}" data-title="{esc(r["title"])}"><time>{title_date(r)}</time><a href="{article_url(r["id"])}">{esc(r["title"])}</a></li>' for r in items)
  sections.append(f'<section class="series" id="series-{esc(g[:2])}"><h2>{esc(series_name(g))} <span>{len(items)}本</span></h2><ul>{links}</ul></section>')
 select=''.join(f'<option value="series-{g[:2]}">{esc(series_name(g))}</option>' for g in sorted(groups))
 latest=''.join(f'<li><time>{title_date(r)}</time><a href="{article_url(r["id"])}">{esc(r["title"])}</a></li>' for r in sorted(records,key=lambda r:r['published_at'],reverse=True)[:5])
 body=f'''<main class="catalog"><section class="hero"><p class="kicker">GPT NOVEL LINE / PUBLIC WRITINGS</p><h1>記事・資料庫</h1><p>AIと仕事をつくる。設計思想、開発記録、技術資料、工房だより。</p><p class="small">Gitを記事の発信元とし、NOTEの原掲載・公開日を来歴として保持しています。公開 {len(index)} 本／{len(groups)} シリーズ。</p><div class="actions"><a href="{ROOT}feed.xml">RSSで購読</a><a href="{ROOT}index.json">記事索引JSON</a><a href="{ROOT}llms.txt">AI向け索引TXT</a></div></section><section class="latest"><h2>新着（原掲載日順）</h2><ul>{latest}</ul></section><section class="filter"><label for="article-query">記事を探す（タイトル・本文）</label><input id="article-query" type="search" placeholder="例：正本、話レイヤー、STOP" autocomplete="off"><label for="article-series">シリーズ</label><select id="article-series"><option value="">すべて</option>{select}</select><p id="article-status" role="status">{len(index)} 本</p></section><div class="series-grid">{''.join(sections)}</div></main>'''
 write(d/'index.html',page('記事・資料庫','AI運用設計、Runtime、小説制作、教育、工房の技術記事と公開履歴。',ROOT,body))
 dump(d/'index.json',{'role':'PUBLIC_ARTICLE_DISCOVERY','source':'Git main','count':len(index),'series':{g:len(rs) for g,rs in sorted(groups.items())},'articles':index})
 dump(d/'search.json',search)
 write(d/'llms.txt','# GPT Novel Line 記事・資料庫\n公開記事のみ。索引は根拠本文ではありません。必要な記事を実読し、原掲載日・記録時点と現行仕様を区別してください。\n\n'+''.join(f'## {series_name(g)}\n'+''.join(f'- {r["title"]} ({title_date(r)}): {article_url(r["id"])} | {article_url(r["id"])}body.txt\n' for r in rs)+'\n' for g,rs in sorted(groups.items())))
 rss=etree.Element('rss',version='2.0');ch=etree.SubElement(rss,'channel')
 for k,v in [('title','GPT Novel Line 記事・資料庫'),('link',ROOT),('description','AI運用設計・技術記事・工房だより')]:etree.SubElement(ch,k).text=v
 for r in index[:30]:
  it=etree.SubElement(ch,'item')
  for k,v in [('title',r['title']),('link',r['url']),('guid',r['url']),('pubDate',format_datetime(datetime.fromisoformat(r['published_at']))),('description',r['description'])]:etree.SubElement(it,k).text=v
 (d/'feed.xml').write_bytes(etree.tostring(rss,encoding='utf-8',xml_declaration=True,pretty_print=True))
 sitemap(d/'sitemap.xml',urls)
 return urls
def sitemap(p,urls):
 ns='http://www.sitemaps.org/schemas/sitemap/0.9';root=etree.Element('{'+ns+'}urlset',nsmap={None:ns})
 for u in sorted(urls):etree.SubElement(etree.SubElement(root,'{'+ns+'}url'),'{'+ns+'}loc').text=u
 p.write_bytes(etree.tostring(root,encoding='utf-8',xml_declaration=True,pretty_print=True))
def finish(repo,out,urls):
 out=Path(out)
 root=out/'sitemap.xml'
 existing={e.text for e in etree.parse(str(root)).xpath('//*[local-name()="loc"]')}
 sitemap(root,existing|urls)
 for p in (out/'llms.txt',out/'START_HERE_MIRROR.txt'):
  with p.open('a',encoding='utf-8') as f:f.write('\nRuntime実体・ZIP・検証資料のGit正本: https://github.com/nlcws/runtime-public-archive\nSkill部品庫: https://github.com/nlcws/skill-chain-registry\n記事・資料庫（Git正本）: '+ROOT+'\n記事索引: '+ROOT+'index.json\nAI向け記事索引: '+ROOT+'llms.txt\nRSS: '+ROOT+'feed.xml\n')
 human=out/'mirror-index.html'
 doc=html.fromstring(human.read_bytes(),parser=html.HTMLParser(encoding='utf-8'))
 main=doc.xpath('//main')
 container=main[0] if main else doc.find('body')
 link=etree.Element('p');a=etree.SubElement(link,'a',href=ROOT);a.text='記事・資料庫（Git正本・全文検索・RSS）';container.insert(0,link)
 human.write_bytes(etree.tostring(doc,encoding='utf-8',method='html',doctype='<!doctype html>'))
 manifest=load(out/'mirror-manifest.json');manifest['article_publication']={'canonical':ROOT,'count':len(urls)-1,'index_sha256':sha((out/'articles/index.json').read_bytes()),'source_tree':'SITE_SOURCE/article-library'}
 dump(out/'mirror-manifest.json',manifest)
def verify_built(repo,out):
 records,assets=read_source(repo);out=Path(out);d=out/'articles';idx=load(d/'index.json');expected={r['id']:r for r in records}
 require(idx['count']==len(expected) and {i['id'] for i in idx['articles']}==set(expected),'article index coverage')
 require(len(idx['articles'])==len(expected),'article index duplicates')
 urls={ROOT}
 for row in idx['articles']:
  r=expected[row['id']];id=r['id'];u=article_url(id);urls.add(u);require(row['url']==u and row['title']==r['title'] and row['published_at']==r['published_at'],'article metadata mismatch')
  p=d/id/'index.html';doc=html.fromstring(p.read_bytes(),parser=html.HTMLParser(encoding='utf-8'))
  require(doc.xpath('//head/link[@rel="canonical"]/@href')==[u],'article canonical mismatch')
  require(doc.xpath('//div[@class="prose"]')[0].text_content().strip()==html.fragment_fromstring(r['body_html'],create_parent='div').text_content().strip(),'rendered article body mismatch')
  require((d/id/'body.txt').is_file(),'article TXT missing')
  for im in doc.xpath('//div[@class="prose"]//img/@src'):
   require(im.startswith(ROOT+'assets/') and (d/'assets'/im.rsplit('/',1)[-1]).is_file(),'rendered image missing')
 require({e.text for e in etree.parse(str(d/'sitemap.xml')).xpath('//*[local-name()="loc"]')}==urls,'article sitemap mismatch')
 require({x['id'] for x in load(d/'search.json')}==set(expected),'article search index mismatch')
 require(all((d/'assets'/a['file']).is_file() and sha((d/'assets'/a['file']).read_bytes())==a['sha256'] for a in assets.values()),'built asset mismatch')
 return urls
