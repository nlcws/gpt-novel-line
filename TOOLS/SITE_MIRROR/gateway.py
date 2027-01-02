"""Render the public front door. Primary routing is decided per click, not by a watcher."""
import html
from urllib.parse import urlsplit, urlencode
from pathlib import Path

CARDS = [
 ('ops','/','運用設計','AIエージェント運用設計','考え方・仕事の組み方・公開資料の入口','#14656a','M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v5H3z M14 15h7v5h-7z'),
 ('education','/education','学ぶ','AIと仕事をつくる','井戸から始めるAIの基礎。解説・実習・教材。','#44733c','M12 21v-9 M12 15C3 15 3 7 3 5c6 0 9 3 9 10z M12 12c0-6 3-9 9-9 0 6-3 9-9 9z'),
 ('novel','/','小説制作','GPT小説執筆ライン','設計・執筆・修正。制作の仕組みと使い方。','#884d47','M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z M12 6v14'),
 ('image','/','画像制作','AI画像生成・画像編集Runtime','絵師さんと、画像の制作・修正・検査。','#97563d','M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h.01'),
 ('librarian','/','業務整理','司書さん / BL90','資料を整理し、判断できる仕事の土台へ。','#49674a','M3 6h7l2 3h9v11H3z M3 6V4h7l2 2h7v3'),
 ('archive','/','公開資料','Runtime Public Archive','現行版・過去版・正本・配布ファイル。','#2859a3','M3 4h18v5H3z M5 9v11h14V9 M9 13h6'),
]

def render(hosts):
    e=lambda value:html.escape(value,quote=True)
    root=urlsplit(hosts['mirror_base']).path
    records={a['key']:a for a in hosts['sites']}
    cards=[]
    for key,path,category,name,desc,color,icon in CARDS:
        site=records['ops' if key=='education' else key]
        fallback=root+site['slug']+path+('/' if not path.endswith('/') else '')
        primary=site['primary']+path
        cards.append(f'<a class="card" style="--accent:{color}" href="{e(fallback)}" data-primary="{e(primary)}"><span class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{e(icon)}"/></svg></span><span class="category">{e(category)}</span><h2>{e(name)}</h2><p>{e(desc)}</p><span class="open">開く</span></a>')
    sheet=(Path(__file__).with_name('gateway.css')).read_text()
    js=(Path(__file__).with_name('gateway.js')).read_text()
    share_title='GPT Novel Line｜総合玄関'
    share_url=hosts['mirror_base']
    share_intent='https://x.com/intent/tweet?'+urlencode({'text':share_title,'url':share_url})
    shortcuts=f'<a href="{e(root+"articles/")}">記事・資料庫</a><a href="{e(root+"mirror-index.html")}">資料を探す</a><a href="{e(root+"llms.txt")}">AI向け索引</a><a href="{e(root+"ai-agent-operations/contact/")}">お問い合わせ</a>'
    icon_path=root+'gateway-icon.svg'
    share_js=(Path(__file__).with_name('gateway-share.js')).read_text()
    return f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta name="description" content="AIと仕事をつくる。運用設計、教育、小説制作、画像制作、業務整理、Runtime公開資料の総合案内。"><title>GPT Novel Line｜総合玄関</title><link rel="icon" type="image/svg+xml" sizes="any" href="{e(icon_path)}"><style>{sheet}</style></head><body>
    <header class="head-wrap"><div class="shell head"><a class="brand" href="{e(root)}"><img src="{e(icon_path)}" width="38" height="38" alt=""><span class="brand-text">GPT NOVEL LINE <span>総合玄関</span></span></a>
    <nav class="desktop-nav" aria-label="補助ナビ">{shortcuts}</nav>
    <details class="mobile-nav"><summary>案内</summary><nav aria-label="補助ナビ">{shortcuts}</nav></details>
    <details class="header-share" id="gateway-share" data-title="{e(share_title)}" data-url="{e(share_url)}"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8"/></svg><span>共有</span></summary><div class="share-popover"><p class="share-title">総合玄関を共有</p><div class="share-options"><a href="{e(share_intent)}" target="_blank" rel="noopener noreferrer">Xで紹介する</a><button type="button" data-share="native" disabled>端末共有（非対応）</button><button type="button" data-share="intro" disabled>紹介文をコピー</button><button type="button" data-share="link" disabled>リンクをコピー</button></div><p class="share-note">投稿はご自身で確認して行ってください。</p><p id="share-notice" role="status" aria-live="polite"></p><textarea id="share-manual" aria-label="共有用テキスト" readonly rows="3" hidden></textarea></div></details>
    </div></header>
    <main class="shell"><section class="hero"><div><p class="eyebrow">AI × WORK × CREATION</p><h1>AIと、<br>仕事をつくる。</h1><p class="lead">学ぶ。つくる。使いこなす。<br>目的に合わせて、行きたい場所を選んでください。</p></div><div class="hero-art" aria-hidden="true"><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="hero-mark">AI<span>WORKSHOP</span></div><i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i></div></section>
    <div class="section-title"><h2>行き先を選ぶ</h2><p id="route-status" role="status" aria-live="polite"></p></div>
    <section class="cards" aria-label="公開コンテンツ">{''.join(cards)}</section>
    <section class="resources"><div><h2>資料を直接探す</h2><p>公開されている教材、Runtime、本文、索引を横断して確認できます。</p></div><div><a href="{e(root+'articles/')}">記事・資料庫・RSS</a><a href="{e(root+'mirror-index.html')}">公開資料・本文索引</a><a href="{e(root+'llms.txt')}">AI向け索引</a><a href="{e(root+'mirror-manifest.json')}">ファイル・SHA-256索引</a><a href="https://github.com/nlcws/gpt-novel-line">サイト・記事の正本</a><a href="https://github.com/nlcws/runtime-public-archive">Runtime公開資材倉庫</a><a href="https://github.com/nlcws/skill-chain-registry">Skill部品庫</a></div></section>
    </main><footer class="shell footer"><span>GPT NOVEL LINE</span><nav aria-label="公開方針"><a href="{e(root+'ai-agent-operations/public-release-policy/')}">公開・利用方針</a> <a href="{e(root+'ai-agent-operations/terms/')}">用語集</a> <a href="{e(root+'ai-agent-operations/contact/')}">お問い合わせ</a></nav></footer>
    <script>{js}</script><script>{share_js}</script></body></html>'''.encode("utf-8")
