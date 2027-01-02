"""Import a supplied note WXR archive. Never import draft or password-protected entries."""
import argparse,csv,hashlib,io,json,re
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from collections import Counter
from PIL import Image
from lxml import html
def digest(b):return hashlib.sha256(b).hexdigest()
def field(i,k):return next((e.text or '' for e in i if e.tag.rsplit('}',1)[-1]==k),'')
def write(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def main():
 p=argparse.ArgumentParser();p.add_argument('--repo',required=True);p.add_argument('--export',required=True);p.add_argument('--classification',required=True);a=p.parse_args()
 repo=Path(a.repo);dest=repo/'SITE_SOURCE/article-library'
 with ZipFile(a.export) as z, ZipFile(a.classification) as old:
  assert z.testzip() is None and old.testzip() is None
  root=ET.fromstring(z.read('note-gpt_novel_line-1.xml'));items=root.findall('.//item')
  ix={x['note_id']:x for x in csv.DictReader(io.StringIO(old.read('記事別索引.tsv').decode('utf-8-sig')),delimiter='\t')}
  groups={k:v['group'] for k,v in ix.items() if v['status']=='publish'}
  # Match previously classified IDs, or the exact series prefix for the new entries.
  records=[];refs=set();count=Counter();excluded=0;repo_assets={}
  public=repo/'SITE_SOURCE'
  for x in sorted(public.glob('*/public/**/*')):
   if x.is_file() and x.suffix.lower() in ('.zip','.txt','.md','.json','.pdf'):
    rel=x.relative_to(public);parts=rel.parts
    repo_assets.setdefault(digest(x.read_bytes()),'/gpt-novel-line/'+parts[0]+'/'+'/'.join(parts[2:]))
  for i in items:
   if field(i,'status')!='publish' or field(i,'post_password'):excluded+=1;continue
   u=field(i,'link');m=re.fullmatch(r'https://note\.com/gpt_novel_line/n/(n[0-9a-f]+)',u);assert m,u
   id=m.group(1);title=field(i,'title');g=groups.get(id)
   if not g:
    if title.startswith('工房だより｜'):g=next(x for x in groups.values() if x.startswith('16_'))
    elif title.startswith('日捲り短編集'):g='20_日捲り短編集'
    else:raise ValueError(title)
   # group comes from TSV; preserve its existing numeric identity.
   b=field(i,'encoded');doc=html.fragment_fromstring(b,create_parent='div')
   images=[e.get('src') for e in doc.xpath('.//img')];assert all(s.startswith('/assets/') and s[1:] in z.namelist() for s in images)
   refs.update(s[1:] for s in images)
   attachments=[]
   for n in z.namelist():
    if n.startswith('assets/'+id+'_') and Path(n).suffix.lower() not in ('.png','.jpg','.jpeg','.webp'):
     bb=z.read(n);sha=digest(bb);attachments.append({'name':Path(n).name,'bytes':len(bb),'sha256':sha,'existing_public_path':repo_assets.get(sha)})
   rec={'id':id,'title':title,'series':g,'published_at':field(i,'post_date').replace(' ','T')+'+09:00','original_modified_at':field(i,'post_modified').replace(' ','T')+'+09:00','status':'publish','origin_url':u,'origin_html_sha256':digest(b.encode()),'body_html':b,'attachments':attachments}
   records.append(rec);count[g]+=1
   write(dest/'entries'/f'{id}.json',rec)
  assert len(records)==len(set(x['id'] for x in records))
  assets={};originals={}
  (dest/'images').mkdir(exist_ok=True)
  for n in sorted(refs):
   b=z.read(n);key=digest(b)
   if key not in originals:
    im=Image.open(io.BytesIO(b));im.load()
    im.thumbnail((1200,1200))
    if im.mode not in ('RGB','RGBA'):im=im.convert('RGBA' if 'transparency' in im.info else 'RGB')
    o=io.BytesIO();im.save(o,format='WEBP',quality=78,method=3)
    data=o.getvalue();sha=digest(data);name=sha+'.webp'
    (dest/'images'/name).write_bytes(data)
    originals[key]={'file':name,'source_sha256':key,'sha256':sha,'bytes':len(data),'width':im.width,'height':im.height}
   assets['/'+n]=originals[key]
  write(dest/'assets.json',assets)
  write(dest/'import.json',{'source':'note export supplied 2027-01-02 JST','source_xml_sha256':digest(z.read('note-gpt_novel_line-1.xml')),'total_entries':len(items),'imported_public':len(records),'excluded_nonpublic':excluded,'series':dict(sorted(count.items())),'image_source_count':len(assets),'unique_webp_count':len(originals),'image_policy':'WebP max 1200px quality 78 display derivative; original images remain on note. Only images referenced in published article bodies imported.','attachment_policy':'Only exact-byte matches to existing published distribution paths linked; other historical attachments remain at original note article.'})
  print('PUBLIC',len(records),'nonpublic excluded',excluded,'series',len(count),'image refs',len(assets),'unique',len(originals),'attachments',sum(len(x['attachments']) for x in records),'existing',sum(bool(a['existing_public_path']) for x in records for a in x['attachments']))
if __name__=='__main__':main()
