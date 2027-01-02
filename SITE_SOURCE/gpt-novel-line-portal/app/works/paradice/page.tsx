import { publicCanonical } from "../../public-canonical";
const magazineUrl = "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b";

const episodes = [
  ["EP001", "テンション値、37", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/emw7kgyavlz34"],
  ["EP002", "入場するためのアトラクション", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/e8i22wcblpqh5"],
  ["EP003", "できます", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/e0gf8edjhb2wz"],
  ["EP004", "楽しませます", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/e22rpe3uhq845"],
  ["EP005", "見るだけでも参加", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/eq2cleqh689i5"],
  ["EP006", "面白いから、やらない", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/ei5kgk20wuprg"],
  ["EP007", "選べるパーク", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/ew2hrak3dpchy"],
  ["EP008", "もっと面白くできます", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/e26v1s3305yim"],
  ["EP009", "門が迷う", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/e1hlq0w4rwnnn"],
  ["EP010", "入場", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/ea19nf5fyjjzc"],
  ["EP011", "テンション値、測定不能", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/ee9aov0oo68xq"],
  ["EP012", "門でいて", "https://tales.note.com/gpt_novel_line/wr0jwvvlpjv0b/episodes/eere9fd9jes4t"],
] as const;

export const metadata = {
  title: "PARA:DICE | GPT小説執筆ライン",
  description: "PARA:DICE Foundation編 EP001〜EP012の公開本文一覧。",
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/paradice") },
};

export default function ParadicePage() {
  return (
    <main className="portal-main">
      <header className="page-hero page-shell work-detail paradice-detail">
        <a className="back-link" href="/works">← 作品一覧へ戻る</a>
        <p className="section-kicker">FOUNDATION · EP001–012</p>
        <h1>PARA:DICE</h1>
        <p>
          連載本文はTALESに移行しました。以下はFoundation編の各話への直通です。未来型テーマパークの入口で、天羽ひよりとMONたちが
          「入場する」を十二話かけて描くFoundation編。
        </p>
        <div className="work-reading-links">
          <a className="button button-primary" href={magazineUrl} target="_blank" rel="noreferrer">
            TALESの作品トップ・全話一覧で読む
          </a>
        </div>
      </header>

      <section className="page-section page-shell paradice-episodes" aria-labelledby="episode-list-title">
        <div className="section-intro">
          <p className="section-kicker">公開本文</p>
          <h2 id="episode-list-title">Foundation 全12話</h2>
        </div>
        <ol className="episode-list">
          {episodes.map(([number, title, href]) => (
            <li key={number}>
              <a href={href} target="_blank" rel="noreferrer">
                <span>{number}</span>
                <strong>{title}</strong>
                <small>TALESで読む ↗</small>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
