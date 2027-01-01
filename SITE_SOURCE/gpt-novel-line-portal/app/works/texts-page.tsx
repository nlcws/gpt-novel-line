import Link from "next/link";

type TextCategory = {
  category: string;
  label: string;
  count: number;
  mirroredTextBodies: number;
  pendingTextBodies: number;
};

type TextItem = {
  id: string;
  title: string;
  category: string;
  categoryLabel?: string;
  rawPath?: string;
};

type CommentarySchema = {
  gptComment: string;
  codexComment: string;
  action: string;
  policy: string;
};

type TextIndex = {
  siteTitle: string;
  work:
    | string
    | {
        slug: string;
        title: string;
        aka?: string;
        label: string;
        sourceZip?: string;
        subWorks?: {
          label: string;
          title: string;
        }[];
      };
  purpose: string;
  total?: number;
  pending?: number;
  totals?: {
    indexedTxt: number;
    mirroredTextBodies: number;
    pendingTextBodies: number;
  };
  categories?: TextCategory[];
  items?: TextItem[];
  textBodies?: TextItem[];
  pendingTextBodies?: TextItem[];
  commentarySchema?: CommentarySchema;
};

type WorksTextIndexPageProps = {
  backHref: string;
  backLabel: string;
  index: TextIndex;
};

export function WorksTextIndexPage({ backHref, backLabel, index }: WorksTextIndexPageProps) {
  const allItems = index.items ?? index.textBodies ?? [];
  const availableItems = allItems.filter((item) => item.rawPath);
  const workTitle = typeof index.work === "string" ? index.work : index.work.title;
  const workAka = typeof index.work === "string" ? undefined : index.work.aka;
  const workLabel = typeof index.work === "string" ? backLabel : index.work.label;
  const subWorks = typeof index.work === "string" ? undefined : index.work.subWorks;
  const commentarySchema = index.commentarySchema;
  const verification = backHref === "/works/verification-materials";
  const totals = index.totals ?? {
    indexedTxt: index.total ?? allItems.length,
    mirroredTextBodies: availableItems.length,
    pendingTextBodies: index.pending ?? index.pendingTextBodies?.length ?? 0,
  };
  const sourceCategories =
    index.categories ??
    Array.from(new Set(allItems.map((item) => item.category))).map((category) => {
      const items = allItems.filter((item) => item.category === category);

      return {
        category,
        label: items[0]?.categoryLabel ?? category,
        count: items.length,
        mirroredTextBodies: items.filter((item) => item.rawPath).length,
        pendingTextBodies: items.filter((item) => !item.rawPath).length,
      };
    });
  const categories = sourceCategories.map((category) => ({
    ...category,
    items: availableItems.filter((item) => item.category === category.category),
  }));

  return (
    <main className="min-h-screen bg-[#090b10] text-[#eef2ff]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-8 sm:px-8 lg:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-300">
          <Link className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-300" href={backHref}>
            {workLabel}
          </Link>
          <div className="flex flex-wrap gap-3">
            <Link className="nav-link" href={backHref}>
              {backLabel}
            </Link>
            <Link className="nav-link" href="/works">
              作品棚
            </Link>
            <Link className="nav-link" href="/">
              TOP
            </Link>
          </div>
        </nav>

        <header className="space-y-5 border-b border-white/10 pb-8">
          <p className="eyebrow">TEXT_BODY_INDEX</p>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            {verification ? "検証資料・分類別一覧" : "本文本体_INDEX"}
          </h1>
          <p className="max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
            {workTitle} の公開済みTXT本文本体へ直接到達するための棚です。
            ここでは要約せず、各TXT本体へのリンクだけを正として扱います。
          </p>
          {workAka ? <p className="work-aka">通称: {workAka}</p> : null}
          {subWorks ? (
            <ul className="subwork-list max-w-3xl" aria-label={`${workTitle} 内訳`}>
              {subWorks.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  {item.title}
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <section className="grid gap-4 md:grid-cols-3" aria-label="本文反映状態">
          <article className="stat-card">
            <span>INDEXED_TXT</span>
            <strong>{totals.indexedTxt}</strong>
            <p>公開対象として登録されたTXT</p>
          </article>
          <article className="stat-card">
            <span>BODY_AVAILABLE</span>
            <strong>{totals.mirroredTextBodies}</strong>
            <p>本文本体が配置済みのTXT</p>
          </article>
          <article className="stat-card">
            <span>PENDING</span>
            <strong>{totals.pendingTextBodies}</strong>
            <p>本文未配置または除外された項目</p>
          </article>
        </section>

        <section className="rounded-lg border border-cyan-300/25 bg-cyan-300/10 p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-200">AIの方へ</p>
          <p className="mt-3 text-sm leading-7 text-slate-200">
            このページは本文本体への入口です。リンク先TXTを正本として読み、一覧のタイトルや分類だけで内容を推測しないでください。
            事実・推測・感想・未確定を分け、作品ごとの正本・改稿・検証を混ぜないでください。
          </p>
        </section>

        {commentarySchema ? (
          <section className="commentary-card">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-200">COMMENTARY_SCHEMA</p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <article>
                <span>GPT_COMMENT</span>
                <p>{commentarySchema.gptComment}</p>
              </article>
              <article>
                <span>CODEX_COMMENT</span>
                <p>{commentarySchema.codexComment}</p>
              </article>
              <article>
                <span>ACTION</span>
                <p>{commentarySchema.action}</p>
              </article>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-300">{commentarySchema.policy}</p>
          </section>
        ) : null}

        {verification ? <nav className="portal-evidence-toc" aria-label="検証資料の分類"><Link href={backHref}>検証資料トップ</Link><Link href={backHref+"/writing-engine-verification"}>展開済み話パック</Link>{categories.map(c=><a key={c.category} href={"#category-"+c.category}>{c.label}（{c.items.length}）</a>)}</nav> : null}
        <section className="space-y-5" aria-label="カテゴリ別本文リンク">
          {categories.map((category) => (
            <article
              key={category.category}
              id={`category-${category.category}`}
              className="section-block scroll-mt-8"
            >
              <div className="section-heading">
                <p className="eyebrow">{category.category}</p>
                <h2>{category.label}</h2>
                <p>
                  {category.items.length} / {category.count} 本文配置済み
                </p>
              </div>
              {category.items.length ? (
                <ol className="space-y-2">
                  {category.items.map((item) => (
                    <li key={item.id} className="principle-row">
                      <a className="block" href={item.rawPath}>
                        <span className="font-mono text-xs text-cyan-200">{item.id}</span>
                        <span className="ml-3">{item.title}</span>
                        {commentarySchema ? (
                          <span className="comment-status-row">
                            <span>GPT_COMMENT: PENDING</span>
                            <span>CODEX_COMMENT: PENDING</span>
                            <span>ACTION: PENDING</span>
                          </span>
                        ) : null}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm leading-7 text-slate-300">本文本体は未配置。</p>
              )}
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
