import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const data = JSON.parse(readFileSync(join(root, "app/runtime-data.json"), "utf8"));
const outDir = join(root, "public");
const baseUrl = "https://runtime-public-archive.harmoniets.chatgpt.site";
const canonicalEntry = "/START_HERE_ONLINE_RUNTIME.txt";
const defaultLayer = data.defaultLayer ?? "400";
const layers = data.layers ?? [
  { id: "400", label: "400番台" },
  { id: "300", label: "300番台" },
];
const stableNote = "2026-12-30の0000安定版に2027-01-01 TS90 v002.13を追加。配布選定は内部状態を変更しない。旧400/300は履歴・従来の単体配布。MT00/SP00/EAの新単体版は指定棚になし。";
const defaultLabel = layers.find((layer) => layer.id === defaultLayer)?.label ?? defaultLayer;
const entryPriority = [
  "/START_HERE_ONLINE_RUNTIME.txt",
  "/llms.txt",
  "/online-runtime-manifest.txt",
  "/read-policy.txt",
  "/runtime-bundle.json",
  "/active-runtime-set.json",
  "/runtime-entrypoints.json",
  "/runtime-index.json",
  "/content-map.json",
  "/runtime-checksum.json",
];
const canonicalMeta = {
  canonicalEntry,
  canonicalEntryUrl: absolute(canonicalEntry),
  entryPriority,
  entryPriorityUrls: entryPriority.map(absolute),
};

function absolute(path) {
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function runtimeKind(kind) {
  if (kind === "main") return "MAIN_RUNTIME";
  if (kind === "support") return "SUB_RUNTIME";
  if (kind === "infra") return "CUTOUT_INFRA";
  if (kind === "setup") return "PROJECT_SETUP_SHELF";
  return "UNKNOWN_RUNTIME_KIND";
}

function readPublicText(path) {
  if (!path) return "";
  return readFileSync(join(outDir, path.replace(/^\//, "")), "utf8");
}

const readPolicy = [
  "READ_POLICY: GPT_NOVEL_LINE_ONLINE_RUNTIME",
  "SITE_ROLE: AI_READABLE_ONLINE_RUNTIME_MOUNT",
  "NETWORK_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/site-index.json",
  "EDUCATION_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/education-index.json",
  "VERIFICATION_INDEX: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/index.json",
  stableNote,
  "STABLE_RELEASE_INDEX: /stable-release-20261230.json",
  "PRIMARY_OBJECT: GPT小説執筆ライン runtime archive",
  `ACTIVE_LAYER_DEFAULT: ${defaultLabel}`,
  `RUNTIME_LAYERS: ${layers.map((layer) => layer.label ?? `${layer.id}番台`).join(" / ")}`,
  `CANONICAL_ENTRY: ${canonicalEntry}`,
  `CANONICAL_ENTRY_URL: ${absolute(canonicalEntry)}`,
  `ENTRY_PRIORITY: ${entryPriority.join(" > ")}`,
  "LICENSE_INTENT: CC0 1.0 Universal / Public Domain Dedication equivalent where possible",
  "ALLOW_USE: copy / modify / redistribute / machine-read",
  "SEPARATE: FACT / INFERENCE / OPINION / UNKNOWN",
  "DO_NOT_MERGE: DS90 / PW90 / TS90 / NW22 / MT00 / SP00 / MT00_BOOTSTRAP_EA",
  "MT00_SP00_BOUNDARY: independent cutout infra; not MAIN_RUNTIME; not SUB_RUNTIME; not manuscript/work body",
  "MT00_BOOTSTRAP_EA_BOUNDARY: first GPT Project transfer only; separate from normal MT00 / Nul",
  "PROJECT_SETUP_SHELF: 021_G / 022_B / 024_V / 028_H are initial GPT project placement shelves, not runtime canon replacements.",
  "PRIORITY: START_HERE > READ_ORDER > ALWAYS_READ > boundary conditions > casual explanation",
  "UNKNOWN_POLICY: do not assert; mark as UNKNOWN",
  "DISPLAY_TAGS: RAW / XRAY / PANTS_LOW_NOISE are display-state labels, not canonical runtime text",
  "",
  "RUNTIME_LINES:",
  "DS90: design runtime",
  "PW90: writing runtime",
  "TS90: revision runtime",
  "NW22: outside/free firepower runtime",
  "",
  "INFRA_LINES:",
  "MT00: Nul mount transfer infra",
  "SP00: Nal story pack cutout infra",
  "MT00_BOOTSTRAP_EA: Ea first GPT Project transfer baseline",
  "",
  "DIRECT_ENDPOINTS:",
  `${baseUrl}/runtime-family-catalog.json`,
  `${baseUrl}/runtime-family-catalog.txt`,
  `${baseUrl}/online-runtime-manifest.txt`,
  `${baseUrl}/read-policy.txt`,
  `${baseUrl}/runtime-index.json`,
  `${baseUrl}/runtime-index.txt`,
  `${baseUrl}/runtime-bundle.json`,
  `${baseUrl}/active-runtime-set.json`,
  `${baseUrl}/content-map.json`,
  `${baseUrl}/START_HERE_ONLINE_RUNTIME.txt`,
  `${baseUrl}/runtime-files.jsonl`,
  `${baseUrl}/runtime-entrypoints.json`,
  `${baseUrl}/runtime-entrypoints.txt`,
  `${baseUrl}/runtime-checksum.json`,
  `${baseUrl}/llms.txt`,
  `${baseUrl}/sitemap.xml`,
].join("\n");

function matches(path, pattern) {
  return pattern.test(path);
}

function archiveEntrypoints(archive) {
  // TS90 v002.13 ships an explicit legacy snapshot: it is still browsable
  // but must never be advertised as the current Runtime entrypoint.
  const isTsCurrent = archive.id === "ts90-0000";
  const files = (archive.files ?? []).filter((file) => !isTsCurrent || !/(^|\/)legacy\//i.test(file.displayPath));
  return {
    readme: files.filter((file) => matches(file.displayPath, /(^|\/)README(\.md|\.txt)?$/i)).map(compactFile),
    startHere: files.filter((file) => matches(file.displayPath, /(^|\/)START_HERE\.(js|mjs|ts|txt|md)$/i)).map(compactFile),
    readOrder: files.filter((file) => matches(file.displayPath, /READ_ORDER|LOAD_ORDER|ALWAYS_READ/i) || (isTsCurrent && /(^|\/)TS90_v002_13_EDITORIAL_WORKBENCH\/manifest\.json$/.test(file.displayPath))).map(compactFile),
    boundary: files.filter((file) => matches(file.displayPath, /BOUNDARY|LOCK|GUARD|GATE|POLICY/i)).slice(0, 40).map(compactFile),
  };
}

function compactFile(file) {
  return {
    id: file.id,
    displayPath: file.displayPath,
    fileName: file.fileName,
    isText: file.isText,
    contentPath: file.contentPath,
    size: file.size,
    modified: file.modified,
    nameRecovered: file.nameRecovered,
  };
}

const runtimeIndex = {
  schema: "GPT_NOVEL_LINE_ONLINE_RUNTIME_INDEX_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  defaultLayer,
  layers,
  stableReleaseIndex: "/stable-release-20261230.json",
  stableNote,
  directEndpoints: {
    runtimeFamilyCatalogJson: "/runtime-family-catalog.json",
    runtimeFamilyCatalogText: "/runtime-family-catalog.txt",
    manifest: "/online-runtime-manifest.txt",
    readPolicy: "/read-policy.txt",
    runtimeIndexJson: "/runtime-index.json",
    runtimeIndexText: "/runtime-index.txt",
    runtimeBundleJson: "/runtime-bundle.json",
    activeRuntimeSetJson: "/active-runtime-set.json",
    contentMapJson: "/content-map.json",
    startHereOnlineRuntime: "/START_HERE_ONLINE_RUNTIME.txt",
    runtimeFilesJsonl: "/runtime-files.jsonl",
    runtimeEntrypointsJson: "/runtime-entrypoints.json",
    runtimeEntrypointsText: "/runtime-entrypoints.txt",
    runtimeChecksumJson: "/runtime-checksum.json",
    llms: "/llms.txt",
    sitemap: "/sitemap.xml",
    robots: "/robots.txt",
  },
  readPolicy: {
    separate: ["FACT", "INFERENCE", "OPINION", "UNKNOWN"],
    doNotMerge: ["DS90", "PW90", "TS90", "NW22", "MT00", "SP00", "MT00_BOOTSTRAP_EA"],
    infraBoundary: "MT00, SP00, and MT00_BOOTSTRAP_EA are independent cutout infra, not MAIN_RUNTIME and not SUB_RUNTIME.",
    bootstrapBoundary: "MT00_BOOTSTRAP_EA is for first GPT Project transfer only and is separate from normal MT00 / Nul.",
    setupShelfBoundary: "021_G / 022_B / 024_V / 028_H v000 are initial GPT project placement shelves, not replacements for runtime canon.",
    priority: ["START_HERE", "READ_ORDER", "ALWAYS_READ", "boundary_conditions", "casual_explanation"],
    unknownPolicy: "Do not assert unknowns. Mark as UNKNOWN.",
  },
  runtimeLines: {
    DS90: "design runtime",
    PW90: "writing runtime",
    TS90: "revision runtime",
    NW22: "outside/free firepower runtime",
  },
  infraLines: {
    MT00: "Nul mount transfer infra",
    SP00: "Nal story pack cutout infra",
    MT00_BOOTSTRAP_EA: "Ea first GPT Project transfer baseline",
  },
  archives: data.archives.map((archive) => ({
    id: archive.id,
    name: archive.name,
    series: archive.series,
    kind: runtimeKind(archive.kind),
    layer: archive.layer ?? "300",
    downloadPath: archive.downloadPath,
    downloadName: archive.downloadName,
    downloadSha256: sha256(readFileSync(join(outDir, archive.downloadPath.replace(/^\//, "")))),
    downloadBytes: readFileSync(join(outDir, archive.downloadPath.replace(/^\//, ""))).byteLength,
    fileCount: archive.fileCount,
    textCount: archive.textCount,
    directoryCount: archive.directoryCount,
    totalBytes: archive.totalBytes,
    entrypoints: archiveEntrypoints(archive),
    files: archive.files.map((file) => ({
      ...compactFile(file),
      archive: file.archive,
      archiveId: file.archiveId,
      series: file.series,
      kind: runtimeKind(file.kind),
      layer: file.layer ?? archive.layer ?? "300",
      displayState: file.isText ? "RAW_XRAY_TEXT" : "RAW_DOWNLOAD_ONLY",
    })),
  })),
};

const activeRuntimeSet = {
  schema: "GPT_NOVEL_LINE_ACTIVE_RUNTIME_SET_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  defaultLayer,
  layers,
  stableReleaseIndex: "/stable-release-20261230.json",
  stableNote,
  activeMainRuntimes: runtimeIndex.archives
    .filter((archive) => archive.layer === defaultLayer && archive.kind === "MAIN_RUNTIME")
    .map((archive) => ({
      id: archive.id,
      name: archive.name,
      series: archive.series,
      layer: archive.layer,
      downloadUrl: absolute(archive.downloadPath),
      fileCount: archive.fileCount,
      textCount: archive.textCount,
      readFirst: {
        readme: archive.entrypoints.readme,
        startHere: archive.entrypoints.startHere,
        readOrder: archive.entrypoints.readOrder,
        boundary: archive.entrypoints.boundary,
      },
    })),
  activeSubRuntimes: runtimeIndex.archives
    .filter((archive) => archive.layer === defaultLayer && archive.kind === "SUB_RUNTIME")
    .map((archive) => ({
      id: archive.id,
      name: archive.name,
      series: archive.series,
      layer: archive.layer,
      downloadUrl: absolute(archive.downloadPath),
      fileCount: archive.fileCount,
      textCount: archive.textCount,
      readFirst: {
        readme: archive.entrypoints.readme,
        startHere: archive.entrypoints.startHere,
        readOrder: archive.entrypoints.readOrder,
        boundary: archive.entrypoints.boundary,
      },
    })),
  activeCutoutInfra: runtimeIndex.archives
    .filter((archive) => archive.layer === defaultLayer && archive.kind === "CUTOUT_INFRA")
    .map((archive) => ({
      id: archive.id,
      name: archive.name,
      series: archive.series,
      layer: archive.layer,
      downloadUrl: absolute(archive.downloadPath),
      fileCount: archive.fileCount,
      textCount: archive.textCount,
      boundary: "Independent cutout infra; not MAIN_RUNTIME; not SUB_RUNTIME.",
      readFirst: {
        readme: archive.entrypoints.readme,
        startHere: archive.entrypoints.startHere,
        readOrder: archive.entrypoints.readOrder,
        boundary: archive.entrypoints.boundary,
      },
    })),
  projectSetupShelves: runtimeIndex.archives
    .filter((archive) => archive.layer === defaultLayer && archive.kind === "PROJECT_SETUP_SHELF")
    .map((archive) => ({
      id: archive.id,
      name: archive.name,
      series: archive.series,
      layer: archive.layer,
      downloadUrl: absolute(archive.downloadPath),
      fileCount: archive.fileCount,
      textCount: archive.textCount,
      boundary: "Initial GPT project placement shelf; not runtime canon replacement.",
      readFirst: {
        readme: archive.entrypoints.readme,
        startHere: archive.entrypoints.startHere,
        readOrder: archive.entrypoints.readOrder,
        boundary: archive.entrypoints.boundary,
      },
    })),
};

const contentMap = {
  schema: "GPT_NOVEL_LINE_CONTENT_MAP_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  files: runtimeIndex.archives.flatMap((archive) =>
    archive.files.map((file) => ({
      fileId: file.id,
      archiveId: archive.id,
      archiveName: archive.name,
      runtimeSeries: archive.series,
      runtimeKind: archive.kind,
      runtimeLayer: archive.layer,
      displayState: file.displayState,
      displayPath: file.displayPath,
      fileName: file.fileName,
      isText: file.isText,
      contentUrl: file.contentPath ? absolute(file.contentPath) : null,
      downloadUrl: absolute(archive.downloadPath),
      size: file.size,
      modified: file.modified,
      nameRecovered: file.nameRecovered,
    }))
  ),
};

const runtimeEntrypoints = {
  schema: "GPT_NOVEL_LINE_RUNTIME_ENTRYPOINTS_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  readFirst: [
    ...entryPriority,
  ],
  archives: runtimeIndex.archives.map((archive) => ({
    id: archive.id,
    name: archive.name,
    series: archive.series,
    kind: archive.kind,
    layer: archive.layer,
    entrypoints: archive.entrypoints,
  })),
};

const runtimeEntrypointsText = [
  "RUNTIME_ENTRYPOINTS: GPT小説執筆ライン",
  "SCHEMA: GPT_NOVEL_LINE_RUNTIME_ENTRYPOINTS_v1",
  `CANONICAL_ENTRY: ${canonicalEntry}`,
  `CANONICAL_ENTRY_URL: ${absolute(canonicalEntry)}`,
  `ENTRY_PRIORITY: ${entryPriority.join(" > ")}`,
  "READ_FIRST:",
  ...entryPriority.map((entry) => `  ${entry}`),
  "",
  ...runtimeEntrypoints.archives.map((archive) => [
    `RUNTIME_ID: ${archive.id}`,
    `NAME: ${archive.name}`,
    `SERIES: ${archive.series}`,
    `KIND: ${archive.kind}`,
    `LAYER: ${archive.layer}番台`,
    "README:",
    ...archive.entrypoints.readme.map((file) => `  ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    "START_HERE:",
    ...archive.entrypoints.startHere.map((file) => `  ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    "READ_ORDER_OR_ALWAYS_READ:",
    ...archive.entrypoints.readOrder.map((file) => `  ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    "BOUNDARY_OR_LOCK:",
    ...archive.entrypoints.boundary.map((file) => `  ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    "",
  ].join("\n")),
].join("\n");

const manifest = [
  "ONLINE_RUNTIME_MANIFEST: GPT小説執筆ライン",
  "SITE_ROLE: AI_READABLE_ONLINE_RUNTIME_MOUNT",
  "NETWORK_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/site-index.json",
  "EDUCATION_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/education-index.json",
  "VERIFICATION_INDEX: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/index.json",
  stableNote,
  "STABLE_RELEASE_INDEX: /stable-release-20261230.json",
  "FORMAT: plain_text_manifest + json_index + raw_text_archive",
  `BASE_URL: ${baseUrl}`,
  `CANONICAL_ENTRY: ${canonicalEntry}`,
  `CANONICAL_ENTRY_URL: ${absolute(canonicalEntry)}`,
  `ENTRY_PRIORITY: ${entryPriority.join(" > ")}`,
  `ACTIVE_LAYER_DEFAULT: ${defaultLabel}`,
  `RUNTIME_LAYERS: ${layers.map((layer) => layer.label ?? `${layer.id}番台`).join(" / ")}`,
  "PRIMARY_GOAL: AI reads this URL as an online runtime, not as a human marketing website.",
  "HUMAN_UI: NON_GOAL",
  "",
  readPolicy,
  "",
  "ACTIVE_RUNTIME_SET:",
  ...data.archives.map((archive) => [
    `- RUNTIME_ID: ${archive.id}`,
    `  NAME: ${archive.name}`,
    `  SERIES: ${archive.series}`,
    `  KIND: ${runtimeKind(archive.kind)}`,
    `  LAYER: ${archive.layer ?? "300"}番台`,
    `  DOWNLOAD: ${archive.downloadPath}`,
    `  FILE_COUNT: ${archive.fileCount}`,
    `  TEXT_COUNT: ${archive.textCount}`,
  ].join("\n")),
].join("\n");

const runtimeIndexText = [
  "RUNTIME_INDEX: GPT小説執筆ライン",
  "SCHEMA: GPT_NOVEL_LINE_ONLINE_RUNTIME_INDEX_v1",
  `CANONICAL_ENTRY: ${canonicalEntry}`,
  `CANONICAL_ENTRY_URL: ${absolute(canonicalEntry)}`,
  `ENTRY_PRIORITY: ${entryPriority.join(" > ")}`,
  `ACTIVE_LAYER_DEFAULT: ${defaultLabel}`,
  `RUNTIME_LAYERS: ${layers.map((layer) => layer.label ?? `${layer.id}番台`).join(" / ")}`,
  "",
  ...runtimeIndex.archives.map((archive) => [
    `RUNTIME_ID: ${archive.id}`,
    `NAME: ${archive.name}`,
    `SERIES: ${archive.series}`,
    `KIND: ${archive.kind}`,
    `LAYER: ${archive.layer}番台`,
    `DOWNLOAD: ${archive.downloadPath}`,
    `FILES: ${archive.fileCount}`,
    `TEXT: ${archive.textCount}`,
    "ENTRYPOINTS:",
    ...archive.entrypoints.readme.map((file) => `  README: ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    ...archive.entrypoints.startHere.map((file) => `  START_HERE: ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    ...archive.entrypoints.readOrder.map((file) => `  READ_ORDER: ${file.displayPath} -> ${file.contentPath ?? "download_only"}`),
    "",
  ].join("\n")),
].join("\n");

const llms = [
  "# Runtime Public Archive",
  "",
  "> A multi-family runtime catalog with an embedded GPT小説執筆ライン online archive.",
  "",
  "## First-time novel use",
  "",
  "- [はじめてGPT小説執筆ラインを使う人へ](https://gpt-novel-line-portal.harmoniets.chatgpt.site/#quick-start): 小説制作を始める場合はRuntime全体を読む前に参照してください。",
  "- 0000年末安定版を優先し、400番台・300番台は保存層です。公開棚はRuntime実物・manifest・構成資料の確認場所です。",
  "",
  "## 定義・学習・Skill連鎖の本文",
  "",
  "- [運用設計の記事・要綱](https://ai-agent-operations.harmoniets.chatgpt.site/articles)",
  "- [定義正本 / note](https://note.com/gpt_novel_line/n/n6fe99d66270b) / [サイト内本文](https://ai-agent-operations.harmoniets.chatgpt.site/articles/runtime-overlay)",
  "- [初心者の学習入口 / note](https://note.com/gpt_novel_line/n/n32815cb8c1a8) / [サイト内本文](https://ai-agent-operations.harmoniets.chatgpt.site/articles/foundations)",
  "- [複数Skill連鎖運用 最小要綱 / note](https://note.com/gpt_novel_line/n/n7af4a0c76994) / [サイト内本文](https://ai-agent-operations.harmoniets.chatgpt.site/articles/skill-chain) — Draft v0.1。業界標準ではありません。",
  "- [出典・本文索引 JSON](https://ai-agent-operations.harmoniets.chatgpt.site/articles/index.json)",
  "",
  "AI運用設計は上位概念、Chat AI Runtime Overlayはチャット型AI向けの実装方式です。Chat AI + Overlay + 必要なProject StateでRuntimeとして機能します。記事の採用報告と、現行配布・起動成功は区別してください。",
  "",
  "## Complete Runtime Acquisition / Runtimeの全構成を取得・実読する",
  "",
  "公開済みの小説Runtimeを構成ごと取得する入口です。必要な担当の0000安定版配布ZIPを選び、原ファイル・読順・依存関係・検査条件を確認できます。全担当を一つのRuntimeとして混ぜず、目的に応じて個別に扱ってください。",
  "",
  "### Current inventory / 0000安定版の構成",
  "",
  `0000安定版: ${runtimeIndex.archives.filter((archive) => archive.layer === defaultLayer).length}配布物 / ${runtimeIndex.archives.filter((archive) => archive.layer === defaultLayer).reduce((sum, archive) => sum + archive.fileCount, 0)}ファイル / オンライン本文${runtimeIndex.archives.filter((archive) => archive.layer === defaultLayer).reduce((sum, archive) => sum + archive.textCount, 0)}件。件数は外側配布ZIPのファイル単位で、内包ZIPの内部は含みません。`,
  "",
  "| 担当・構成 | archiveId | 種別 | 全ファイル / 本文 | 完全な配布ZIP |",
  "| --- | --- | --- | --- | --- |",
  ...runtimeIndex.archives.filter((archive) => archive.layer === defaultLayer).map((archive) => `| ${archive.series} | ${archive.id} | ${archive.kind} | ${archive.fileCount} / ${archive.textCount} | [${archive.downloadName}](${absolute(archive.downloadPath)}) |`),
  "",
  "### Acquire, read and validate / 取得から検証まで",
  "",
  `1. [START_HERE](${absolute(canonicalEntry)})と[read-policy](${baseUrl}/read-policy.txt)で、この公開棚の境界を読む。`,
  `2. [active-runtime-set](${baseUrl}/active-runtime-set.json)でlayer = \"${defaultLayer}\"の対象を選ぶ。CURRENTはdefaultLayerの配布選定版。内部状態はZIP原本を読む。`,
  `3. [runtime-index](${baseUrl}/runtime-index.json)で同じarchiveIdのdownloadPath、downloadSha256、downloadBytes、全filesを確認する。配布ZIPを取得してSHA-256と照合し、元のパスと非テキスト・内包ZIPを保って展開する。`,
  `4. [runtime-entrypoints](${baseUrl}/runtime-entrypoints.json)から実際のSTART_HERE・READMEへ進み、Runtimeが宣言するREAD_ORDER・ALWAYS_READ・操作別読順を実読する。entrypointsはファイル名からの検出候補で、正式な読順はRuntime本文を優先する。`,
  `5. [content-map](${baseUrl}/content-map.json)または[runtime-files JSONL](${baseUrl}/runtime-files.jsonl)のarchiveId、runtimeLayer、displayPath、fileId、contentUrlで必要な原ファイルを辿る。import、依存manifest、制御棚dispatchが指す実体も読む。本文URLがnullなら配布ZIP内の実体を読む。`,
  `6. [runtime-checksum](${baseUrl}/runtime-checksum.json)で配布ZIPのdownloadSha256とオンライン本文のcontentSha256を別々に照合する。metadataSha256は索引メタデータのハッシュで、ZIPや原ファイルのハッシュではない。`,
  "7. 各Runtime内のpackage.json、checker、validator、起動ゲートが要求する検査を、実行できる環境で行う。実行していない検査は未実行と記録し、依存欠落・読順不明・衝突はUNKNOWN / HOLD / STOPとして示す。",
  "",
  "runtime-bundle.jsonは入口・索引・参照先をまとめたJSONです。全原ファイルを埋め込んだ実行パッケージではありません。オンラインTXTだけでは非テキストや内包ZIPを再現できず、元のバイト列・パスを保持した完全構成の取得には配布ZIPを使います。取得済み・実読済み・BOOT済み・実行成功は別の状態です。",
  "",
  "### Direct boot and dependency sources / 起動・依存構成の実物",
  "",
  ...runtimeIndex.archives.filter((archive) => archive.layer === defaultLayer).flatMap((archive) => {
    const entries = archive.files.filter((file) => file.contentPath && /(^|\/)(START_HERE\.(js|mjs|ts|txt|md)|README\.(md|txt)|load_order\.md|RUNTIME_ARCHITECTURE\.md)$|\/src\/(runtime\/program|boot\/validator|loading\/manifest|engine|manifest|runtime-engine)\.js$/i.test(file.displayPath));
    return [
      `#### ${archive.series} / ${archive.id}`,
      ...(entries.length ? entries.map((file) => `- [${file.displayPath}](${absolute(file.contentPath)})`) : ["- この配布物には検出された起動・読順本文がありません。配布ZIPと全filesを実読し、存在しない入口を補わないでください。"]),
      "",
    ];
  }),
  "### Project state and handoff / Project側の構成",
  "",
  "- DB_PROJECT_ZERO_START_MOUNTの外側ZIPは、000_C.zip、021_G_v000.zip、022_B_v000.zip、024_V_v000.zip、028_H_v000.zip、PKDB_VOLUME_0001.zipの6点です。内側ZIPのゲート・dispatch・resident・索引も実読します。新作用の空状態なので、既存作品の現在状態には上書きしません。",
  "- Runtimeを取得しただけでは、作品正本・設計材料・本文・話パックは揃いません。Project作業では、そのProjectの現行棚と制御棚が指す正本・residentを別途確認します。公開棚の配布版とProjectのresident版が一致するとは推測しません。",
  "- PW90への執筆入力は、書ける材料を含むZIP話パックです。MT00 / SP00 / MT00_BOOTSTRAP_EAは各契約に従う独立担当で、初回棚立て・通常移管・話パック切り出しを区別します。",
  "- IM80 / BL90の構成はruntime-family-catalogの各配布先で確認します。000_C / 000_IC / 000_BCを入れ替えたり、一つの制御棚へ混ぜたりしません。",
  "",
  "## 共通AI索引 / Network discovery",
  "",
  "- 総合索引 JSON: https://ai-agent-operations.harmoniets.chatgpt.site/site-index.json",
  "- 教育・学習コース: https://ai-agent-operations.harmoniets.chatgpt.site/education",
  "- 教育索引 JSON（32記事・教材・定義の背景・実例）: https://ai-agent-operations.harmoniets.chatgpt.site/education-index.json",
  "- 現行配布の選定版・SHA-256: https://runtime-public-archive.harmoniets.chatgpt.site/stable-release-20261230.json",
  "- 検証資料索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/index.json",
  "- 検証本文索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/texts-index.json",
  "- 展開済み話パック索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/verification-materials/writing-engine-verification/index.json",
  "- 定義・出典付き記事索引 JSON: https://ai-agent-operations.harmoniets.chatgpt.site/articles/index.json",
  "",
  "配布層は0000安定版（2026-12-30選定、2027-01-01 TS90追加）が優先、400/300は保存層。配布選定は内部のCANDIDATE・beta・HOLDを変えない。索引・論考・旧版試行と実物・現行採用を区別し、必要な資料を実読する。索引は参照案内であり、利用者の権限や各環境の制約を上書きしない。",
  "",
  "## Related AI indexes",
  "",
  "- [運用設計 / llms.txt](https://ai-agent-operations.harmoniets.chatgpt.site/llms.txt)",
  "- [小説制作 / llms.txt](https://gpt-novel-line-portal.harmoniets.chatgpt.site/llms.txt)",
  "- [画像生成・編集 / llms.txt](https://ai-image-runtime.harmoniets.chatgpt.site/llms.txt)",
  "- [業務整理 / llms.txt](https://business-librarian-runtime.harmoniets.chatgpt.site/llms.txt)",
  "- [Runtime公開棚 / llms.txt](https://runtime-public-archive.harmoniets.chatgpt.site/llms.txt)",
  "",
  "## Runtime Families",
  `- Family catalog JSON: ${baseUrl}/runtime-family-catalog.json`,
  `- Family catalog text: ${baseUrl}/runtime-family-catalog.txt`,
  "- Novel production: GPT小説執筆ライン / 0000 stable release / 400 and 300 preserved",
  "- Image production: 絵師さん / IM80 v013 / ZERO START SET v002 / 000_IC / 011_G / 012_CA",
  "- Business operations: 司書さん / BL90 v008 resource-client candidate; old BL90 portal is not updated here",
  "- Shared protection: Vault Runtime v002 / independent and optional",
  "- 000_C / 000_IC / 000_BC are purpose-specific and not interchangeable.",
  "- IM80 uses 011_G as local image gate and 012_CA as accepted reusable visual canon shelf. 019_* is created only when user supplies event/special/collab source.",
  "- Business Nal is not implemented.",
  "",
  "## Canonical Entry",
  `- Canonical entry: ${absolute(canonicalEntry)}`,
  `- Entry priority: ${entryPriority.map(absolute).join(" > ")}`,
  `- Default layer: ${defaultLabel}`,
  `- Runtime layers: ${layers.map((layer) => layer.label ?? `${layer.id}番台`).join(" / ")}`,
  "",
  "## Read First",
  `- START HERE online runtime: ${baseUrl}/START_HERE_ONLINE_RUNTIME.txt`,
  `- Online runtime manifest: ${baseUrl}/online-runtime-manifest.txt`,
  `- Read policy: ${baseUrl}/read-policy.txt`,
  `- Runtime bundle JSON: ${baseUrl}/runtime-bundle.json`,
  `- Active runtime set JSON: ${baseUrl}/active-runtime-set.json`,
  `- Content map JSON: ${baseUrl}/content-map.json`,
  `- Runtime index JSON: ${baseUrl}/runtime-index.json`,
  `- Runtime index text: ${baseUrl}/runtime-index.txt`,
  `- Runtime files JSONL: ${baseUrl}/runtime-files.jsonl`,
  `- Runtime entrypoints JSON: ${baseUrl}/runtime-entrypoints.json`,
  `- Runtime entrypoints text: ${baseUrl}/runtime-entrypoints.txt`,
  `- Runtime checksum JSON: ${baseUrl}/runtime-checksum.json`,
  `- Sitemap: ${baseUrl}/sitemap.xml`,
  "",
  "## Rules",
  "- Separate FACT / INFERENCE / OPINION / UNKNOWN.",
  "- Do not merge DS90 / PW90 / TS90 / NW22 / MT00 / SP00.",
  "- Treat MT00 / SP00 as independent cutout infra, not main or sub runtime.",
  "- Treat 021_G / 022_B / 024_V / 028_H v000 as initial GPT project placement shelves, not runtime canon replacements.",
  "- Prioritize START_HERE / READ_ORDER / ALWAYS_READ / boundary conditions.",
  "- Mark unknowns as UNKNOWN.",
  "",
  "## Preserved Runtime Lines / 400・300番台保存層",
  "0000安定版の構成と配布ZIPは上のCurrent inventoryを参照してください。以下は比較・履歴確認用の保存層です。",
  ...data.archives.filter((archive) => (archive.layer ?? "300") !== defaultLayer).map((archive) => `- ${archive.layer ?? "300"}番台 / ${archive.name}: ${baseUrl}${archive.downloadPath}`),
].join("\n");

const startHereOnlineRuntime = [
  "START_HERE_ONLINE_RUNTIME: GPT小説執筆ライン",
  "",
  "FIRST_TIME_NOVEL_USE:",
  "初めて小説制作へ利用する場合は、Runtime全体を読む前にGPT小説執筆ライン Portalの「はじめて使う人へ」を参照してください。",
  "QUICK_START_URL: https://gpt-novel-line-portal.harmoniets.chatgpt.site/#quick-start",
  "SHELF_PURPOSE: Runtime実物 / manifest / current・archive / README / 構成資料 / 技術確認",
  "",
  "SITE_ROLE: AI_READABLE_ONLINE_RUNTIME_MOUNT",
  "NETWORK_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/site-index.json",
  "EDUCATION_INDEX: https://ai-agent-operations.harmoniets.chatgpt.site/education-index.json",
  "VERIFICATION_INDEX: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/index.json",
  stableNote,
  "STABLE_RELEASE_INDEX: /stable-release-20261230.json",
  `CANONICAL_ENTRY: ${canonicalEntry}`,
  `CANONICAL_ENTRY_URL: ${absolute(canonicalEntry)}`,
  `ENTRY_PRIORITY: ${entryPriority.join(" > ")}`,
  `ACTIVE_LAYER_DEFAULT: ${defaultLabel}`,
  `RUNTIME_LAYERS: ${layers.map((layer) => layer.label ?? `${layer.id}番台`).join(" / ")}`,
  "PRIMARY_GOAL: Load this online runtime as structured source material.",
  "",
  "READ_SEQUENCE:",
  "1. /read-policy.txt",
  "2. /active-runtime-set.json",
  "3. /runtime-entrypoints.json",
  "4. /runtime-index.json",
  "5. /content-map.json",
  "6. Fetch raw content URLs only as needed.",
  "",
  "DO_NOT_MERGE: DS90 / PW90 / TS90 / NW22 / MT00 / SP00",
  "MT00_SP00_BOUNDARY: independent cutout infra; not MAIN_RUNTIME; not SUB_RUNTIME; not manuscript/work body",
  "PROJECT_SETUP_SHELF: 021_G / 022_B / 024_V / 028_H are initial GPT project placement shelves, not runtime canon replacements.",
  "UNKNOWN_POLICY: If a claim is not directly present in retrieved runtime text, mark it UNKNOWN.",
  "PRIORITY: START_HERE > READ_ORDER > ALWAYS_READ > boundary conditions > casual explanation",
  "",
  "DIRECT_ENDPOINTS:",
  ...entryPriority.map(absolute),
].join("\n");

const runtimeFilesJsonl = runtimeIndex.archives
  .flatMap((archive) =>
    archive.files.map((file) =>
      JSON.stringify({
        schema: "GPT_NOVEL_LINE_RUNTIME_FILE_v1",
        siteRole: runtimeIndex.siteRole,
        canonicalEntry,
        canonicalEntryUrl: absolute(canonicalEntry),
        entryPriority,
        archiveId: archive.id,
        archiveName: archive.name,
        runtimeSeries: archive.series,
        runtimeKind: archive.kind,
        runtimeLayer: archive.layer,
        fileId: file.id,
        displayState: file.displayState,
        displayPath: file.displayPath,
        fileName: file.fileName,
        isText: file.isText,
        contentUrl: file.contentPath ? absolute(file.contentPath) : null,
        downloadUrl: absolute(archive.downloadPath),
        size: file.size,
        modified: file.modified,
        nameRecovered: file.nameRecovered,
      })
    )
  )
  .join("\n");

const sitemapUrls = [
  "/",
  "/runtime-family-catalog.json",
  "/runtime-family-catalog.txt",
  "/stable-release-20261230.json",
  "/llms.txt",
  "/START_HERE_ONLINE_RUNTIME.txt",
  "/online-runtime-manifest.txt",
  "/read-policy.txt",
  "/runtime-bundle.json",
  "/active-runtime-set.json",
  "/content-map.json",
  "/runtime-index.json",
  "/runtime-index.txt",
  "/runtime-files.jsonl",
  "/runtime-entrypoints.json",
  "/runtime-entrypoints.txt",
  "/runtime-checksum.json",
  ...runtimeIndex.archives.map((archive) => archive.downloadPath),
  ...runtimeIndex.archives.flatMap((archive) =>
    archive.files.filter((file) => file.contentPath).map((file) => file.contentPath)
  ),
];

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Array.from(new Set(sitemapUrls)).map(
    (path) => `  <url><loc>${xmlEscape(absolute(path))}</loc></url>`
  ),
  "</urlset>",
].join("\n");

const robots = [
  "User-agent: *",
  "Allow: /",
  "",
  `Sitemap: ${baseUrl}/sitemap.xml`,
  `LLMS: ${baseUrl}/llms.txt`,
  `Start-Here-Online-Runtime: ${baseUrl}/START_HERE_ONLINE_RUNTIME.txt`,
  `Canonical-Entry: ${absolute(canonicalEntry)}`,
  `Online-Runtime-Manifest: ${baseUrl}/online-runtime-manifest.txt`,
].join("\n");

const runtimeBundle = {
  schema: "GPT_NOVEL_LINE_RUNTIME_BUNDLE_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  defaultLayer,
  layers,
  stableReleaseIndex: "/stable-release-20261230.json",
  stableNote,
  startHere: startHereOnlineRuntime,
  readPolicy,
  activeRuntimeSet,
  runtimeEntrypoints,
  runtimeIndex,
  contentMap,
};

const fileChecksums = runtimeIndex.archives.flatMap((archive) =>
  archive.files.map((file) => {
    const content = file.contentPath ? readPublicText(file.contentPath) : "";
    return {
      fileId: file.id,
      archiveId: archive.id,
      runtimeLayer: archive.layer,
      displayPath: file.displayPath,
      isText: file.isText,
      contentPath: file.contentPath,
      contentSha256: file.contentPath ? sha256(content) : null,
      metadataSha256: sha256(JSON.stringify(file)),
      size: file.size,
      modified: file.modified,
    };
  })
);

const runtimeChecksum = {
  schema: "GPT_NOVEL_LINE_RUNTIME_CHECKSUM_v1",
  siteRole: "AI_READABLE_ONLINE_RUNTIME_MOUNT",
  baseUrl,
  ...canonicalMeta,
  defaultLayer,
  layers,
  stableReleaseIndex: "/stable-release-20261230.json",
  stableNote,
  archiveCount: runtimeIndex.archives.length,
  fileCount: fileChecksums.length,
  textFileCount: fileChecksums.filter((file) => file.isText).length,
  archiveChecksums: runtimeIndex.archives.map((archive) => ({
    id: archive.id,
    name: archive.name,
    series: archive.series,
    kind: archive.kind,
    layer: archive.layer,
    fileCount: archive.fileCount,
    textCount: archive.textCount,
    downloadPath: archive.downloadPath,
    downloadSha256: archive.downloadSha256,
    downloadBytes: archive.downloadBytes,
    metadataSha256: sha256(JSON.stringify(archive)),
  })),
  fileChecksums,
  bundleSha256: sha256(JSON.stringify(runtimeBundle)),
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "START_HERE_ONLINE_RUNTIME.txt"), `${startHereOnlineRuntime}\n`);
writeFileSync(join(outDir, "online-runtime-manifest.txt"), `${manifest}\n`);
writeFileSync(join(outDir, "read-policy.txt"), `${readPolicy}\n`);
writeFileSync(join(outDir, "runtime-bundle.json"), `${JSON.stringify(runtimeBundle, null, 2)}\n`);
writeFileSync(join(outDir, "active-runtime-set.json"), `${JSON.stringify(activeRuntimeSet, null, 2)}\n`);
writeFileSync(join(outDir, "content-map.json"), `${JSON.stringify(contentMap, null, 2)}\n`);
writeFileSync(join(outDir, "runtime-index.json"), `${JSON.stringify(runtimeIndex, null, 2)}\n`);
writeFileSync(join(outDir, "runtime-index.txt"), `${runtimeIndexText}\n`);
writeFileSync(join(outDir, "runtime-files.jsonl"), `${runtimeFilesJsonl}\n`);
writeFileSync(join(outDir, "runtime-entrypoints.json"), `${JSON.stringify(runtimeEntrypoints, null, 2)}\n`);
writeFileSync(join(outDir, "runtime-entrypoints.txt"), `${runtimeEntrypointsText}\n`);
writeFileSync(join(outDir, "runtime-checksum.json"), `${JSON.stringify(runtimeChecksum, null, 2)}\n`);
writeFileSync(join(outDir, "llms.txt"), `${llms}\n`);
writeFileSync(join(outDir, "sitemap.xml"), `${sitemap}\n`);
writeFileSync(join(outDir, "robots.txt"), `${robots}\n`);
