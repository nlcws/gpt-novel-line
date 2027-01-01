export type HistoryEntry = {
  date: string;
  target: "portal" | "runtime-archive" | "policy";
  action: "added" | "replaced" | "policy-update";
  title: string;
  versionOrFile: string;
  publicUrl: string;
  verification: string[];
  note: string;
  sha256?: string;
};

export const historyEntries: HistoryEntry[] = [
  {
    date: "2026-09-11",
    target: "portal",
    action: "replaced",
    title: "Portal内の一般概念ページを独立サイトへ整理",
    versionOrFile: "/, /links, /resources, /how-it-works, /terms, /llms.txt, /ai.txt, /portal-manifest.json, /sitemap.xml",
    publicUrl: "https://gpt-novel-line-portal.harmoniets.chatgpt.site",
    verification: ["build", "rendered-html-test", "deploy"],
    note:
      "Portal配下の /ai-agent-operations を削除し、AIエージェント運用設計は独立サイト https://ai-agent-operations.harmoniets.chatgpt.site/ へ一本化。Portal内には用語変換ゲート /terms を残した。",
  },
  {
    date: "2026-09-01",
    target: "portal",
    action: "replaced",
    title: "Public Architecture Redesign v006 独立Concept補正",
    versionOrFile: "/ai-agent-operations, /, /terms, /portal-manifest.json",
    publicUrl: "https://ai-agent-operations.harmoniets.chatgpt.site/",
    verification: ["build", "test", "deploy"],
    note:
      "Generic ConceptをPortal配下の見せ方から分離。単独タイトル、単独トップ、一般語だけで成立する本文へ変更し、GPT小説執筆ラインは後半の実装例で初めて接続する。",
  },
  {
    date: "2026-09-01",
    target: "portal",
    action: "added",
    title: "Public Architecture Redesign v005 を反映",
    versionOrFile:
      "/ai-agent-operations, /terms, /, /links, /llms.txt, /ai.txt, /portal-manifest.json, /sitemap.xml",
    publicUrl: "https://ai-agent-operations.harmoniets.chatgpt.site/",
    verification: ["build", "test", "deploy"],
    note:
      "外部入口ではAIエージェント運用設計などの一般語を優先し、Portalで一般語からGPT小説執筆ライン内の呼び方へ翻訳する構造を追加。",
  },
  {
    date: "2026-09-01",
    target: "portal",
    action: "added",
    title: "ランタイム置き場の300番台/400番台導線を追加",
    versionOrFile: "/, /links, /llms.txt, /ai.txt, /portal-manifest.json",
    publicUrl: "https://gpt-novel-line-portal.harmoniets.chatgpt.site/links",
    verification: ["build", "test", "deploy"],
    note:
      "ランタイム公開棚v19で400番台を現行層、300番台を保存層として分けたため、ポータルTOP、公開リンク棚、AI向け入口、manifestへ同じ境界を追加。",
  },
  {
    date: "2026-08-05",
    target: "runtime-archive",
    action: "added",
    title: "エーアを新規追加し、ヌルとナルを版上げ",
    versionOrFile:
      "MT00_BOOTSTRAP_EA_v001_GPT_PROJECT_FIRST_TRANSFER_BASELINE_FINALIZED_v001.zip / MT00_v002_CLEAN_BASELINE_TRANSFER_FINALIZED_v002.zip / SP00_v002_CLEAN_BASELINE_STORY_PACK_FINALIZED_v001.zip",
    publicUrl:
      "https://runtime-public-archive.harmoniets.chatgpt.site/runtime-index.txt",
    sha256:
      "EA=f45e41113f27b65e5a24465b351f0a79370f2aea593c8da6e393808889a5e537; MT00=05f35e613f0e0451c649a3a5ed7984f6a0dd6bf7901ec7b4b40b1efa8f273d80; SP00=95081b42cf95a48e679d7e7648d74b83a2b2e8d5c539753e6336f68c8462eecf",
    verification: ["CRC", "sha256", "build", "test", "deploy", "public URL 200"],
    note:
      "MT00_BOOTSTRAP_EAはGPT Project初回移管用として新規追加。通常ヌルMT00と話パック担当ナルSP00は、それぞれv002系を現行DLとして公開棚へ接続。",
  },
  {
    date: "2026-08-05",
    target: "portal",
    action: "added",
    title: "公開履歴と運用メモ棚を追加",
    versionOrFile: "/history, /history.txt, /notes, /notes.txt",
    publicUrl: "https://gpt-novel-line-portal.harmoniets.chatgpt.site/history",
    verification: ["build", "test", "deploy"],
    note:
      "履歴は冷たい台帳、運用メモは仕様ではない雑感として分離。ランタイム正本や公開方針へ混ぜない。",
  },
  {
    date: "2026-08-05",
    target: "runtime-archive",
    action: "replaced",
    title: "DS90を新ナンバリングへ差し替え",
    versionOrFile: "DS90_v0300_CLEAN_BASELINE_FINALIZED_v002.zip",
    publicUrl:
      "https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/downloads/DS90_v0300_CLEAN_BASELINE_FINALIZED_v002.zip",
    sha256: "b0aba518496e3d3f20f599cfab3cbd4e8ce432493e82fa743ede290f30c19281",
    verification: ["CRC", "sha256", "build", "test", "deploy", "public URL 200"],
    note:
      "旧DS90 v020系の現行DLを外し、v0300 clean baseline v002を設計さん正本の現行番号として公開棚へ接続。",
  },
  {
    date: "2026-08-05",
    target: "policy",
    action: "policy-update",
    title: "誤認防止札、非公式札、責任境界を追加",
    versionOrFile:
      "/, /public-release-policy, /ja/concepts, /llms.txt, /ai.txt, /portal-manifest.json",
    publicUrl: "https://gpt-novel-line-portal.harmoniets.chatgpt.site",
    verification: ["build", "test", "deploy", "public route check"],
    note:
      "自由利用を、丸投げ装置ではなく人間主導のAI制作工程として読ませるための境界札を追加。",
  },
];

export function historyText() {
  const lines = [
    "# GPT Novel Line Public History",
    "",
    "ROLE: PUBLIC_HISTORY",
    "CANON_STATUS: log only; not runtime canon, public policy text, READ_ORDER, or work condition source.",
    "SCOPE: portal updates, runtime archive updates, public-facing policy labels, and verified route changes.",
    "",
  ];

  for (const entry of historyEntries) {
    lines.push(`## ${entry.date} / ${entry.target} / ${entry.action}`);
    lines.push(`TITLE: ${entry.title}`);
    lines.push(`VERSION_OR_FILE: ${entry.versionOrFile}`);
    if (entry.sha256) {
      lines.push(`SHA256: ${entry.sha256}`);
    }
    lines.push(`PUBLIC_URL: ${entry.publicUrl}`);
    lines.push(`VERIFICATION: ${entry.verification.join(", ")}`);
    lines.push(`NOTE: ${entry.note}`);
    lines.push("");
  }

  return lines.join("\n");
}
