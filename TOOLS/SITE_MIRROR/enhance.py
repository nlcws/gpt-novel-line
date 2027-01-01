"""Validate / finish static mirror without fetching anything."""
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json, hashlib
from lxml import html, etree
from collections import defaultdict
from sync import ROOT, ORIGINS, SLUGS, relpath, norm, local_url, page, esc, index_pages, sha
LABELS=dict(zip(SLUGS,('AIエージェント運用設計・教育','GPT小説執筆ライン','Runtime Public Archive','司書さん / BL90','AI画像生成・画像編集Runtime')))
ARCH='https://runtime-public-archive.harmoniets.chatgpt.site'
def finish(out):
 out=Path(out)
 manifest_path=out/'mirror-manifest.json'
 manifest=json.loads(manifest_path.read_text());rows=manifest['original_to_mirror'];known=set(rows)
 checks=json.loads((out/'runtime-public-archive/runtime-checksum.json').read_text())
 records={}
 by=defaultdict(list)
 for a in checks['archiveChecksums']:
  u=norm(ARCH+a['downloadPath']);records[u]={'label':a['name']+' | '+a['layer']+' | '+Path(a['downloadPath']).name}
  by[a['layer']].append((a['name']+' ZIP',u))
 for a in checks['fileChecksums']:
  if a.get('isText') and a.get('contentPath'):
   u=norm(ARCH+a['contentPath']);records[u]={'label':a['displayPath']+' | '+a['runtimeLayer']}
   by[a['runtimeLayer']].append((a['displayPath'],u))
 # Add bibliographic titles from public, already mirrored source indexes.
 for u,m in rows.items():
  p=out/relpath(u)
  if not p.is_file():raise RuntimeError(f'missing mirror file: {p}')
  if m.get('type')=='text/html':
   doc=html.fromstring(p.read_bytes(),parser=html.HTMLParser(encoding='utf-8'))
   records[u]={'label':''.join(doc.xpath('//title/text()')).strip() or urlsplit(u).path}
   # Never carry executable event handlers or form actions into an emergency copy.
   for e in doc.iter():
    if not isinstance(e.tag,str):continue
    for k in list(e.attrib):
     if k.lower().startswith('on'):del e.attrib[k]
    if (e.get('href') or '').lstrip().lower().startswith('javascript:'):del e.attrib['href']
    if e.tag=='form':
     for k in ['action','method','target']:e.attrib.pop(k,None)
   if u==ARCH+'/':
    for e in doc.xpath('//a[@href]'):
     href=e.get('href')
     if '?layer=' in href:
      from urllib.parse import parse_qs
      layer=parse_qs(urlsplit(href).query).get('layer',[''])[0]
      if layer in by:e.set('href',ROOT+'archive-layer-'+layer+'.html')
    for e in doc.xpath('//*[@id="reader"]//button'):
     txt=''.join(e.itertext()).strip()
     layer=next((x for x in by if txt.startswith(x)),None)
     if layer:
      e.tag='a';e.set('href',ROOT+'archive-layer-'+layer+'.html');e.attrib.pop('disabled',None);e.attrib.pop('title',None)
    aside=doc.xpath('//aside[contains(@class,"mirror-note")]')[0]
    for layer in sorted(by):
     a=etree.SubElement(aside,'a',href=ROOT+'archive-layer-'+layer+'.html');a.text=layer+'本文・ZIP'
   p.write_bytes(etree.tostring(doc,encoding='utf-8',method='html',doctype='<!doctype html>'))
  elif m.get('type') != 'text/css' and p.suffix != '.css':
   if sha(p.read_bytes())!=m['sha256']:raise RuntimeError(f'source byte mismatch {u}')
  if p.suffix=='.json' and p.stat().st_size<5*1024*1024:
   try:j=json.loads(p.read_text())
   except (ValueError,UnicodeError):continue
   if isinstance(j,dict) and isinstance(j.get('items'),list):
    for a in j['items']:
     if isinstance(a,dict) and isinstance(a.get('rawPath'),str) and a.get('title'):
      target=norm(u.split('/works/')[0]+a['rawPath']) if a['rawPath'].startswith('/') and '/works/' in u else None
      if target in known:records[target]={'label':str(a['title'])}
 # Every advertised archive hash and all present physical bytes are verified.
 for a in checks['archiveChecksums']:
  u=norm(ARCH+a['downloadPath']);assert sha((out/relpath(u)).read_bytes())==a['downloadSha256'],u
 for a in checks['fileChecksums']:
  if a.get('isText') and a.get('contentPath'):
   u=norm(ARCH+a['contentPath']);assert sha((out/relpath(u)).read_bytes())==a['contentSha256'],u
 for layer,entries in by.items():
  body='<h1>'+esc(layer)+' 公開資料・本文</h1><p><a href="'+ROOT+'runtime-public-archive/">公開棚へ戻る</a>　<a href="'+ROOT+'mirror-index.html">横断索引</a></p><ul>'
  body+=''.join('<li><a href="'+esc(local_url(u))+'">'+esc(label)+'</a></li>' for label,u in entries if u in known)
  (out/('archive-layer-'+layer+'.html')).write_bytes(page(layer+'公開資料・本文',body+'</ul>'))
 index_pages(out,known,records,LABELS)
 entry=out/'START_HERE_MIRROR.txt'
 entry.write_text('GPT小説執筆ライン｜予備公開ミラーのAI向け入口\n'
   'このサイトは既存公開サイト群の静的な予備公開先。Runtime正本そのものの変更・再定義は行っていない。\n'
   '参照先: https://nlcws.github.io/gpt-novel-line/mirror-manifest.json\n'
   'original_to_mirror で元の公開URLから mirror_path を正確に解決する。mirror_path は https://nlcws.github.io を先頭に付ける。\n'
   '元TXT・JSON・ZIPは原本のバイトを保持。HTML/CSSは表示用に変換した別物。sha256 は元ファイル、mirror_sha256 はミラー物。\n'
   'ファイルが見つからない場合は推測で補わず不足として示す。版・内部状態・採用条件は原資料のまま確認する。\n'
   '人間向け索引: https://nlcws.github.io/gpt-novel-line/mirror-index.html\n',encoding='utf-8')
 root=out/'index.html';d=html.fromstring(root.read_bytes(),parser=html.HTMLParser(encoding='utf-8'))
 main=d.xpath('//main')[0];note=etree.SubElement(main,'p');a=etree.SubElement(note,'a',href=ROOT+'START_HERE_MIRROR.txt');a.text='AI向けミラー参照入口';a.tail='　';a=etree.SubElement(note,'a',href=ROOT+'mirror-manifest.json');a.text='URL対応・SHA-256索引'
 root.write_bytes(etree.tostring(d,encoding='utf-8',method='html',doctype='<!doctype html>'))
 for u,m in rows.items():
  p=out/relpath(u);m['mirror_sha256']=sha(p.read_bytes())
  if u in records:m['label']=records[u]['label']
 manifest['counts']['verified_mirror_files']=len(rows)
 manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 broken=[]
 for p in out.rglob('*.html'):
  doc=html.fromstring(p.read_bytes(),parser=html.HTMLParser(encoding='utf-8'))
  for e in doc.xpath('//*[@href or @src]'):
   for a in ('href','src'):
    href=e.get(a,'')
    if not href.startswith(ROOT):continue
    loc=unquote(urlsplit(href).path[len(ROOT):])
    dest=out/loc
    if dest.is_dir():dest=dest/'index.html'
    if not dest.is_file():broken.append((str(p.relative_to(out)),href))
 if broken:raise RuntimeError('mirror local link missing: '+str(broken[:30]))
 # Check that both portable artifacts and their exact source manifest survived.
 for origin,(mf,asset) in __import__('sync').PORTABLE_ASSETS.items():
  m=json.loads((out/relpath(origin+'/'+mf)).read_bytes());b=(out/relpath(origin+asset)).read_bytes()
  assert sha(b)==m['sha256'] and len(b)==m['bytes'],asset
  assert rows[origin+asset]['sha256']==m['sha256'],asset
 print(f'validated {len(rows)} mirrored URL paths, original raw bytes, archive SHA-256, portable UI SHA-256, and local HTML href/src targets')
if __name__=='__main__':
 import sys
 finish(sys.argv[1])
