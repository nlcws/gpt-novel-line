import { publicCanonical } from "../public-canonical";
import Link from "next/link";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works") },
  title: "作品 | GPT小説執筆ライン",
  description: "GPT小説執筆ラインから生まれた作品を読む入口。",
};

const works = [
  ["PARA:DICE", "未来型テーマパークの入口で、『入場する』を十二話かけて描くFoundation編。", "paradice"],
  ["泣かせない係のおねぇちゃん、世界を盛りすぎる", "世界を盛りながら、泣かせないために走る連作。", "sis-project"],
  ["追伸は必ず。", "追伸から続いていく年度単位の物語。", "tsuishin"],
  ["判断シリーズ", "判断、街、新判断へ連なる作品群。", "judgement-series"],
  ["ちゃんと戻る、っていう希望", "戻ることと待つことをめぐる短編群。", "hope-return"],
  ["明日は、まだここにある", "明日へ残るものを描いた短編。", "still-here-tomorrow"],
  ["風待町シリーズ", "寺、猫、雪を含む風待町の物語。", "kz-series"],
  ["SS短編集", "独立して読める短編小説の棚。", "ss-collection"],
] as const;

export default function WorksPage() {
  return (
    <main className="portal-main">
      <header className="page-hero page-shell">
        <p className="section-kicker">作品</p>
        <h1>このラインから<br />生まれた作品</h1>
        <p>公開中の本文とシリーズを、作品ごとに読めます。</p>
      </header>
      <section className="page-section page-shell works-grid works-grid-wide" aria-label="作品一覧">
        {works.map(([title, body, slug]) => (
          <Link key={slug} className="work-card" href={`/works/${slug}`}>
            <h2>{title}</h2><p>{body}</p><span>作品を見る</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
