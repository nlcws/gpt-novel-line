const norm = (s) => String(s ?? "").trim().toLowerCase();
const any = (t, xs) => xs.some((x) => t.includes(x));
const rxAny = (t, xs) => xs.some((x) => x.test(t));

const PUBLIC_TARGET = [
  "note記事", "note用", "noteの座談会", "zenn記事", "zenn用",
  "あいぺん", "近況ノート", "なろう", "活動報告", "近況報告",
  "記事", "告知文", "公開文", "解説記事"
];
const WRITE_ACTION = ["書いて", "書く", "執筆", "作って", "原稿", "下書き", "draft", "write"];
const REVISE_ACTION = ["直して", "直す", "修正", "推敲", "校正", "リライト", "edit", "revise"];
const DESIGN_ACTION = ["設計", "構成", "見出し", "論点", "読者", "流れ", "タイトル案"];
const GENERIC_TEXT = ["文章", "原稿", "本文", "prose", "manuscript"];

const STRONG_FICTION_WRITE = [
  /小説本文(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /短編(?:小説)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /長編(?:小説)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /物語(?:本文)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /シナリオ(?:本文)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /記事風小説(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /第\s*\d+\s*話(?:の本文)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /エピソード(?:本文)?(?:を|の)?(?:書いて|書く|執筆|生成)/,
  /(?:novel|story)(?:\s+prose)?\s+(?:write|draft)/
];
const STRONG_FICTION_REVISE = [
  /小説本文(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/,
  /短編(?:小説)?(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/,
  /長編(?:小説)?(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/,
  /物語本文(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/,
  /シナリオ本文(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/,
  /第\s*\d+\s*話(?:の本文)?(?:を|の)?.*(?:直して|直す|修正|推敲|校正)/
];

export function classifyPublicWritingTurn(command, context = {}) {
  const text = norm(command);
  const explicitTarget = norm(context.targetKind);
  const explicitNonNovelPublic = context.explicitNonNovelPublic === true;

  if (!text) return { decision: "PASS_TO_DS90_BASE", reason: "EMPTY_OR_BASE_HANDLED" };

  if (rxAny(text, STRONG_FICTION_REVISE)) {
    return { decision: "HANDOFF_TS90", reason: "EXPLICIT_FICTION_REVISION" };
  }
  if (rxAny(text, STRONG_FICTION_WRITE)) {
    return { decision: "HANDOFF_PW90", reason: "EXPLICIT_FICTION_DELIVERABLE" };
  }

  const publicTarget = explicitNonNovelPublic ||
    ["note_article", "zenn_article", "aipen_progress_note", "narou_activity_report"].includes(explicitTarget) ||
    any(text, PUBLIC_TARGET);
  const wantsWrite = any(text, WRITE_ACTION);
  const wantsRevise = any(text, REVISE_ACTION);
  const wantsDesign = any(text, DESIGN_ACTION);

  if (publicTarget && (wantsWrite || wantsRevise)) {
    return {
      decision: "ALLOW_DS90_PUBLIC_WRITING",
      reason: wantsRevise ? "EXPLICIT_NON_NOVEL_PUBLIC_REVISION" : "EXPLICIT_NON_NOVEL_PUBLIC_WRITING"
    };
  }

  if (publicTarget && wantsDesign) {
    return { decision: "PASS_TO_DS90_BASE", reason: "PUBLIC_DESIGN_WITHOUT_FINAL_WRITING" };
  }

  if ((wantsWrite || wantsRevise) && any(text, GENERIC_TEXT)) {
    return { decision: "STOP_AMBIGUOUS_TEXT_TARGET", reason: "TEXT_KIND_NOT_RESOLVED" };
  }

  return { decision: "PASS_TO_DS90_BASE", reason: "NO_PATCH_MATCH" };
}
