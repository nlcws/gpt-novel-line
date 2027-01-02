"""Search-facing Pages metadata, separate from exact Runtime distribution bytes."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import json
from lxml import html, etree
from sync import HOSTS, ORIGINS, SLUGS, ROOT, norm, local_url, relpath

BASE=HOSTS["mirror_base"]
ORIGIN=urlsplit(BASE).scheme+"://"+urlsplit(BASE).netloc
NS="http://www.sitemaps.org/schemas/sitemap/0.9"
def github_url(u):
    p=local_url(u)
    return urljoin(ORIGIN,p)
def write_sitemap(path,urls):
    root=etree.Element("{"+NS+"}urlset",nsmap={None:NS})
    for u in sorted(set(urls)):
        etree.SubElement(etree.SubElement(root,"{"+NS+"}url"),"{"+NS+"}loc").text=u
    path.write_bytes(etree.tostring(root,encoding="utf-8",xml_declaration=True,pretty_print=True))
def edit_meta(doc,canonical,index,known,source=None,root_page=False):
    head=doc.find("head")
    assert head is not None
    # Enforce one canonical and one robots element. Original note canonicals stay intact.
    for tag in head.xpath('.//link[contains(concat(" ",normalize-space(@rel)," ")," canonical ")]|.//meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="robots"]'):
        tag.drop_tree()
    etree.SubElement(head,"link",rel="canonical",href=canonical)
    etree.SubElement(head,"meta",name="robots",content="index,follow" if index else "noindex,follow")
    if index:
        for tag in head.xpath('.//meta[@property="og:url"]'):
            tag.set("content",canonical)
        for tag in head.xpath('.//meta[@property="og:image" or @name="twitter:image"]'):
            raw=tag.get("content","")
            if source: raw=urljoin(source,raw)
            if norm(raw) in known:tag.set("content",github_url(raw))
        for tag in head.xpath('.//link[@rel="alternate" and @hreflang]'):
            raw=urljoin(source or BASE,tag.get("href",""))
            if norm(raw) in known:tag.set("href",github_url(raw))
        def mapped(v):
            if isinstance(v,str) and norm(v) in known:return github_url(v)
            if isinstance(v,list):return [mapped(x) for x in v]
            if isinstance(v,dict):return {k:mapped(x) for k,x in v.items()}
            return v
        for tag in head.xpath('.//script[@type="application/ld+json"]'):
            try:j=json.loads(tag.text or "")
            except ValueError:continue
            tag.text=json.dumps(mapped(j),ensure_ascii=False).replace("<","\\u003c")
    if root_page:
        title="GPT Novel Line｜総合玄関"
        description="AIと仕事をつくる。運用設計、教育、小説制作、画像制作、業務整理、Runtime公開資料の総合案内。"
        for prop,value in [("og:type","website"),("og:title",title),("og:description",description),("og:url",canonical),("og:site_name","GPT Novel Line")]:
            etree.SubElement(head,"meta",property=prop,content=value)
        og_source=next((x for x in known if x.endswith("/social/operations-og.png")),None)
        if og_source:
            og=github_url(og_source)
            etree.SubElement(head,"meta",property="og:image",content=og)
            etree.SubElement(head,"meta",name="twitter:card",content="summary_large_image")
            etree.SubElement(head,"meta",name="twitter:image",content=og)
        etree.SubElement(head,"script",type="application/ld+json").text=json.dumps({"@context":"https://schema.org","@type":"WebSite","name":"GPT Novel Line","url":canonical},ensure_ascii=False)
    # Keep titles and original descriptions; only literal visible text fills genuinely missing descriptions.
    if not head.xpath('.//meta[translate(@name,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="description"]'):
        candidate=doc.xpath('//main//p[normalize-space()]')
        if candidate:
            desc=" ".join(candidate[0].text_content().split())[:160]
            if desc:etree.SubElement(head,"meta",name="description",content=desc)
    return doc
def write_html(path,doc):
    path.write_bytes(etree.tostring(doc,encoding="utf-8",method="html",doctype="<!doctype html>"))
def apply(out,rows):
    out=Path(out);known=set(rows)
    pages={s:[] for s in SLUGS}
    exclusions=[]
    article_index=out/'articles/index.json'
    article_canonicals={a['origin_url']:a['url'] for a in json.loads(article_index.read_text())['articles'] if a.get('origin_url')} if article_index.is_file() else {}
    for u,row in rows.items():
        if row.get("type")!="text/html":continue
        p=out/relpath(u)
        doc=html.fromstring(p.read_bytes(),parser=html.HTMLParser(encoding="utf-8"))
        current=doc.xpath('//head//link[@rel="canonical"]/@href')
        external=[c for c in current if urlsplit(c).netloc and urlsplit(c).netloc not in {urlsplit(x).netloc for x in ORIGINS} and not c.startswith(BASE)]
        if external:
            # Note is the original for reproduced articles. Do not compete with it.
            assert len(set(external))==1,(u,external)
            canonical=article_canonicals.get(external[0],external[0]);index=False;exclusions.append({"page":github_url(u),"canonical":canonical})
        else:
            canonical=github_url(u);index=True;pages[ORIGINS[urlsplit(u).scheme+"://"+urlsplit(u).netloc]].append(canonical)
        write_html(p,edit_meta(doc,canonical,index,known,u))
    gateway=out/"index.html";doc=html.fromstring(gateway.read_bytes(),parser=html.HTMLParser(encoding="utf-8"))
    write_html(gateway,edit_meta(doc,BASE,True,known,root_page=True))
    all_urls=[BASE]+[u for items in pages.values() for u in items]
    write_sitemap(out/"sitemap.xml",all_urls)
    for slug,urls in pages.items():
        write_sitemap(out/slug/"sitemap.xml",urls)
        p=out/slug/"robots.txt"
        if p.is_file():p.write_text("User-agent: *\nAllow: /\nSitemap: "+BASE+"sitemap.xml\n",encoding="utf-8")
    # Project-level robots.txt is not the domain-root robots directive; submit XML via Search Console.
    (out/"robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: "+BASE+"sitemap.xml\n",encoding="utf-8")
    (out/"llms.txt").write_text("# GPT Novel Line / AIエージェント運用設計\n\n公開サイトの総合入口。索引は参照のためのもの。Runtimeの正本・版・実行条件は個別資料で確認してください。\n\n"
        +"## 人間・AI共通の入口\n"
        + "\n".join("- "+label+": "+BASE+path for label,path in [
        ("総合玄関",""),("運用設計","ai-agent-operations/"),("教育","ai-agent-operations/education/"),("教材・原文索引","ai-agent-operations/education/library/"),("小説制作","gpt-novel-line-portal/"),("画像制作","ai-image-runtime/"),("業務整理","business-librarian-runtime/"),("Runtime Public Archive","runtime-public-archive/"),("AI Split Workbench","ai-agent-operations/ai-split-workbench/"),("検索用サイトマップ","sitemap.xml")])
        +"\n\n## AI・配布資料の索引\n"
        + "\n".join("- "+label+": "+BASE+path for label,path in [
        ("入口・参照ルール","START_HERE_MIRROR.txt"),("全公開URL・SHA-256対応","mirror-manifest.json"),("全文検索索引","mirror-index.html"),("運用設計AI索引","ai-agent-operations/llms.txt"),("小説制作AI索引","gpt-novel-line-portal/llms.txt"),("Runtime参照開始","runtime-public-archive/START_HERE_ONLINE_RUNTIME.txt"),("Runtime索引","runtime-public-archive/llms.txt"),("司書さんAI索引","business-librarian-runtime/llms.txt"),("絵師さんAI索引","ai-image-runtime/llms.txt")])
        +"\n",encoding="utf-8")
    # Confirm every sitemap URL resolves to a canonical indexable file; no raw ZIP/TXT/JSON dump.
    for u in all_urls:
        rel=urlsplit(u).path[len(ROOT):];p=out/rel/"index.html"
        assert p.is_file(),u
        doc=html.fromstring(p.read_bytes(),parser=html.HTMLParser(encoding="utf-8"))
        assert doc.xpath('//head//link[@rel="canonical"]/@href')==[u],u
        assert doc.xpath('//head//meta[@name="robots"]/@content')==["index,follow"],u
    for line in (out/"llms.txt").read_text(encoding="utf-8").splitlines():
        if BASE in line:
            loc=line.split(BASE,1)[1];target=out/loc
            if target.is_dir():target=target/"index.html"
            assert target.is_file(),line
    for s in ["llms.txt","sitemap.xml","google0745a3033158a745.html"]:
        assert (out/s).is_file(),s
    return {"canonical_host":"GitHub Pages","indexable_html":len(all_urls),"preserved_external_canonical":exclusions,"sitemap":BASE+"sitemap.xml"}
