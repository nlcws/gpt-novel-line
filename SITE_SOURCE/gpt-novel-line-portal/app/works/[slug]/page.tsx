import { publicCanonical } from "../../public-canonical";
import Link from "next/link";
import { notFound } from "next/navigation";
import { workShelves } from "../data";
import VerificationLanding from "../../components/verification-landing";

type PageProps = { params: Promise<{ slug: string }> };

const publicDescriptions: Record<string, string> = {
  paradice: "未来型テーマパークの入口で、『入場する』を十二話かけて描くFoundation編。",
  tension: "テーマパークを舞台に、テンションを測ろうとする人々を描く物語。",
  "sis-project": "世界を盛りながら、泣かせないために走る連作。",
  tsuishin: "追伸から続いていく年度単位の物語。",
  "judgement-series": "判断、街、新判断へ連なる作品群。",
  "hope-return": "戻ることと待つことをめぐる短編群。",
  "still-here-tomorrow": "明日へ残るものを描いた短編。",
  "kz-series": "寺、猫、雪を含む風待町の物語。",
  "ss-collection": "独立して読める短編小説の棚。",
  "verification-materials": "運用、比較、執筆エンジンの検証に使った資料。",
  "runtime-infra": "移管と話パック切り出しを担当する補助Runtimeの資料。",
};

export function generateStaticParams() {
  return workShelves.map((work) => ({ slug: work.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const work = workShelves.find((item) => item.slug === slug);
  return work ? { title: `${work.title} | GPT小説執筆ライン`, description: publicDescriptions[slug] ?? work.summary, alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/" + slug) } } : {};
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const work = workShelves.find((item) => item.slug === slug);
  if (!work) notFound();
  if (slug === "verification-materials") return <VerificationLanding />;

  const bodyLink = work.indexLinks?.find((link) => link.label.includes("本文本体"));
  const verificationLinks = slug === "verification-materials" ? [
    { label: "運用マウント", href: "/works/verification-materials/texts#category-operation-mount" },
    { label: "素材集", href: "/works/verification-materials/texts#category-gacha-materials" },
    { label: "ポータル移管資料", href: "/works/verification-materials/texts#category-portal-transfer-shelves" },
  ] : [];
  const visibleLinks = work.shelfRole === "knowledge"
    ? [...(work.indexLinks?.filter((link) => !/JSON|TXT/.test(link.label)).slice(0, 6) ?? []), ...verificationLinks]
    : bodyLink ? [bodyLink] : [];

  return (
    <main className="portal-main">
      <article className="page-hero page-shell work-detail">
        <Link className="back-link" href={work.shelfRole === "knowledge" ? "/resources" : "/works"}>
          ← {work.shelfRole === "knowledge" ? "資料へ戻る" : "作品一覧へ戻る"}
        </Link>
        <h1>{work.title}</h1>
        {work.aka ? <p className="work-alias">通称：{work.aka}</p> : null}
        <p>{publicDescriptions[slug] ?? work.summary}</p>
        {work.subWorks ? (
          <ul className="plain-subworks">{work.subWorks.map((item) => <li key={item.title}>{item.title}</li>)}</ul>
        ) : null}
        {visibleLinks?.length ? (
          <div className="work-reading-links">
            {visibleLinks.map((link) => <Link key={link.href} className="button button-primary" href={link.href}>{work.shelfRole === "knowledge" ? link.label : "本文一覧を開く"}</Link>)}
          </div>
        ) : (
          <p className="quiet-note">このポータルから読める本文は、まだ接続されていません。</p>
        )}
      </article>
    </main>
  );
}
