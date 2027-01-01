import Link from "next/link";
import index from "../works/index-data/verification-materials/texts-index.json";
import expanded from "../works/index-data/verification-materials/writing-engine-verification-extracted.json";
const base = "/works/verification-materials";
const detail: Record<string,string> = {"operation-reports":"運用を試した記録・結果","layer-reports":"話レイヤーの定義・試行・検証資料","comparison-verification":"比較条件・比較結果の根拠","writing-engine-verification":"執筆エンジンの試行と検証ログ","templates":"検証や設計に使った型","operation-mount":"統一マウント運用の構成・記録","gacha-materials":"短編ガチャの素材・構成","portal-transfer-shelves":"公開棚の移管・再開記録","runtime-commentary":"Runtimeごとの補助解説"};
const primary=["layer-reports","comparison-verification","writing-engine-verification","operation-reports"];
const main=primary.map(id=>index.categories.find(c=>c.category===id)!).filter(Boolean);
const other=index.categories.filter(c=>!primary.includes(c.category));
export default function VerificationLanding(){
 const cards=(items: typeof index.categories)=>items.map(c=><Link className="portal-evidence-card" key={c.category} href={base+"/texts#category-"+c.category}><strong>{c.label}</strong><span>{detail[c.category]}</span><small>{c.mirroredTextBodies} 本 / 実資料一覧を開く</small></Link>);
 return <main className="portal-main">
 <header className="page-hero page-shell"><nav className="inline-links" aria-label="現在地"><Link href="/">小説ポータル</Link><span>›</span><Link href="/resources">資料</Link><span>› 検証資料</span></nav><p className="section-kicker">VERIFICATION MATERIALS</p><h1>検証・比較資料棚</h1><p>公開している{index.totals.mirroredTextBodies}本の資料を分類別に辿れます。試走・記録・比較素材は現行Runtimeや作品の正本ではありません。</p><div className="hero-actions"><Link className="button button-primary" href={base+"/texts"}>全資料の一覧</Link><Link className="button button-secondary" href={base+"/writing-engine-verification"}>展開済み話パック</Link></div></header>
 <section className="page-section page-shell"><h2>まず探すなら</h2><div className="portal-evidence-grid">{cards(main)}</div></section>
 <section className="page-section page-shell"><h2>執筆エンジン検証の実物</h2><Link className="portal-evidence-card" href={base+"/writing-engine-verification"}><strong>展開済み話パック</strong><span>ONEECHAN writer-pack / {expanded.rootCount} root・{expanded.totalFiles}ファイル</span><small>元のパスを保持した展開資料へ</small></Link></section>
 <section className="page-section page-shell"><h2>構成・素材・補助解説</h2><div className="portal-evidence-grid">{cards(other)}<Link className="portal-evidence-card" href="/works/runtime-infra"><strong>ヌル・ナルの切り出し基盤</strong><span>移管と話パックの責務境界</span></Link></div></section>
 <section className="page-section page-shell"><details className="portal-index-details"><summary>AI・機械向け索引とファイル一覧</summary><nav className="inline-links" aria-label="機械向け資料索引"><a href={base+"/index.json"}>素材索引 JSON</a><a href={base+"/index.txt"}>素材索引 TXT</a><a href={base+"/texts-index.json"}>本文索引 JSON</a><a href={base+"/texts-index.txt"}>本文索引 TXT</a><a href="/verification-materials/writing-engine-verification/index.json">展開索引 JSON</a><a href="/verification-materials/writing-engine-verification/filelist.tsv">展開一覧 TSV</a></nav></details><p>配布中のRuntimeそのものを読む場合は<a href="https://runtime-public-archive.harmoniets.chatgpt.site/#current-downloads">Runtime公開棚</a>へ。</p></section>
 </main>;
}
