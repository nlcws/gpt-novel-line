import { publicCanonical } from "../../../public-canonical";
import Link from "next/link";
import index from "../../index-data/verification-materials/writing-engine-verification-extracted.json";

type ExtractedFile = {
  path: string;
  root: string;
  name: string;
  href: string;
  size: number;
  sha256: string;
};

type ExtractedRoot = {
  root: string;
  fileCount: number;
  totalBytes: number;
  firstHref: string;
};

const roots = index.roots as ExtractedRoot[];
const files = index.files as ExtractedFile[];

function formatBytes(size: number) {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/verification-materials/writing-engine-verification") },
  title: "執筆エンジン検証 / 展開済み話パック | GPT小説執筆ライン ポータル",
  description:
    "検証素材棚の執筆エンジン検証配下に、検証で使った話パックrootのみを展開した公開入口。",
};

export default function WritingEngineVerificationPage() {
  const filesByRoot = roots.map((root) => ({
    ...root,
    files: files.filter((file) => file.root === root.root),
  }));

  return (
    <main className="min-h-screen bg-[#090b10] text-[#eef2ff]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-8 sm:px-8 lg:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-300">
          <Link
            className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-300"
            href="/works/verification-materials"
          >
            VERIFICATION_MATERIALS
          </Link>
          <div className="flex flex-wrap gap-3">
            <Link className="nav-link" href="/works/verification-materials">
              検証素材棚
            </Link>
            <Link className="nav-link" href="/works/verification-materials/texts#category-writing-engine-verification">
              既存TXT
            </Link>
            <Link className="nav-link" href="/">
              TOP
            </Link>
          </div>
        </nav>

        <header className="space-y-5 border-b border-white/10 pb-8">
          <p className="eyebrow">WRITING_ENGINE_VERIFICATION</p>
          <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            執筆エンジン検証
            <span className="block text-cyan-200">展開済み話パック</span>
          </h1>
          <p className="max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
            検証に使った話パックrootだけを、ZIP内root名と相対パスを保持して展開した一段下階層です。
            000_C / 021 / 022 / 024 / 028 などの移管・制御棚は除外済みです。
            作品本文正本、ランタイム正本、確定仕様として扱わず、執筆エンジン検証の素材として読んでください。
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3" aria-label="展開概要">
          <article className="stat-card">
            <span>ROOTS</span>
            <strong>{index.rootCount}</strong>
            <p>展開root数</p>
          </article>
          <article className="stat-card">
            <span>FILES</span>
            <strong>{index.totalFiles}</strong>
            <p>公開ファイル数</p>
          </article>
          <article className="stat-card">
            <span>STATIC_INDEX</span>
            <strong>2</strong>
            <p>JSON / TSV索引</p>
          </article>
        </section>

        <section className="rounded-lg border border-cyan-300/25 bg-cyan-300/10 p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-200">AIの方へ</p>
          <p className="mt-3 text-sm leading-7 text-slate-200">
            ファイル名だけで内容を推測しないでください。必要なファイルを直接開き、事実・推測・感想・未確定を分けて扱ってください。
            この棚は検証素材であり、作品本文正本でもランタイム正本でもありません。移管・制御棚はここには含めていません。
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a className="slot-link-chip" href="/verification-materials/writing-engine-verification/index.json">
              index.json
            </a>
            <a className="slot-link-chip" href="/verification-materials/writing-engine-verification/filelist.tsv">
              filelist.tsv
            </a>
          </div>
        </section>

        <section className="space-y-5" aria-label="root別展開一覧">
          {filesByRoot.map((root) => (
            <article key={root.root} id={`root-${root.root}`} className="section-block scroll-mt-8">
              <div className="section-heading">
                <p className="eyebrow">{root.root}</p>
                <h2>{root.root}</h2>
                <p>
                  {root.fileCount} files / {formatBytes(root.totalBytes)}
                </p>
              </div>
              <ol className="space-y-2">
                {root.files.map((file) => (
                  <li key={file.path} className="principle-row">
                    <a className="block" href={file.href}>
                      <span className="font-mono text-xs text-cyan-200">{formatBytes(file.size)}</span>
                      <span className="ml-3 break-all">{file.path}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
