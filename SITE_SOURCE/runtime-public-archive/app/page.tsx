"use client";
import SharedMobileMenu from "./shared-mobile-menu";

import { useEffect, useMemo, useState } from "react";
import archiveData from "./runtime-data.json";
import { resolvePublicUrl } from "../portable/portable-config";

type RuntimeFile = {
  id: string;
  archive: string;
  archiveId: string;
  series: string;
  kind: "main" | "support" | "infra" | "setup";
  layer: string;
  displayPath: string;
  originalPath: string;
  fileName: string;
  dirName: string;
  size: number;
  modified: string;
  isText: boolean;
  contentPath: string | null;
  encoding: string | null;
  preview: string | null;
  nameRecovered: boolean;
};

type RuntimeArchive = {
  id: string;
  name: string;
  series: string;
  kind: "main" | "support" | "infra" | "setup";
  layer: string;
  downloadName: string;
  downloadPath: string;
  fileCount: number;
  textCount: number;
  directoryCount: number;
  totalBytes: number;
  recoveredNameCount: number;
  files: RuntimeFile[];
};

const archives = archiveData.archives as RuntimeArchive[];
const layers = (archiveData.layers ?? [
  { id: archiveData.defaultLayer ?? "400", label: `${archiveData.defaultLayer ?? "400"}番台` },
  { id: "300", label: "300番台" },
]) as { id: string; label: string; description?: string }[];
const defaultLayer = archiveData.defaultLayer ?? layers[0]?.id ?? "400";
const onlineRuntimeEndpoints = [
  { label: "START_HERE_ONLINE_RUNTIME", href: "/START_HERE_ONLINE_RUNTIME.txt" },
  { label: "ONLINE_RUNTIME_MANIFEST", href: "/online-runtime-manifest.txt" },
  { label: "READ_POLICY", href: "/read-policy.txt" },
  { label: "RUNTIME_BUNDLE", href: "/runtime-bundle.json" },
  { label: "ACTIVE_RUNTIME_SET", href: "/active-runtime-set.json" },
  { label: "CONTENT_MAP", href: "/content-map.json" },
  { label: "RUNTIME_INDEX_JSON", href: "/runtime-index.json" },
  { label: "RUNTIME_INDEX_TXT", href: "/runtime-index.txt" },
  { label: "RUNTIME_FILES_JSONL", href: "/runtime-files.jsonl" },
  { label: "RUNTIME_ENTRYPOINTS", href: "/runtime-entrypoints.json" },
  { label: "RUNTIME_ENTRYPOINTS_TXT", href: "/runtime-entrypoints.txt" },
  { label: "RUNTIME_CHECKSUM", href: "/runtime-checksum.json" },
  { label: "RUNTIME_FAMILY_CATALOG", href: "/runtime-family-catalog.json" },
  { label: "STABLE_RELEASE_20261230", href: "/stable-release-20261230.json" },
  { label: "LLMS_TXT", href: "/llms.txt" },
  { label: "SITEMAP", href: "/sitemap.xml" },
  { label: "ROBOTS", href: "/robots.txt" },
];
const runtimeFamilies = [
  {
    id: "novel",
    label: "01 / NOVEL PRODUCTION",
    title: "GPT小説執筆ライン",
    status: "PUBLIC / 0000 DEFAULT",
    body: "設計・執筆・修正・自由制作と、状態移管・話単位梱包を扱う小説制作系。",
    links: [
      ["Portal", "https://gpt-novel-line-portal.harmoniets.chatgpt.site/"],
      ["0000 安定版 / 400・300 保存層", "#reader"],
    ],
  },
  {
    id: "image",
    label: "02 / IMAGE PRODUCTION",
    title: "絵師さん / IM80",
    status: "PUBLIC / v013 ZERO START v002",
    body: "ROUGH、CANONIZATION、CANON_ASSET、ILLUSTRATIONを分ける画像生成・画像正本化系。",
    links: [
      ["ZERO START SET v002", "/runtime-archive/downloads/0000/TMP_IM80_ZERO_START_SET_v002.zip"],
      ["IM80 v013 本体", "/runtime-archive/downloads/0000/TMP_IM80_v013_IMAGE_RUNTIME.zip"],
      ["正本テンプレート v002", "/runtime-archive/downloads/0000/TMP_IM80_CANON_TEMPLATE_STANDARD_v002.zip"],
      ["従来の画像ポータル（未更新）", "https://ai-image-runtime.harmoniets.chatgpt.site/"],
    ],
  },
  {
    id: "business",
    label: "03 / BUSINESS OPERATIONS",
    title: "司書さん / BL90",
    status: "配布選定 / v008 CANDIDATE",
    body: "既存の業務情報を検索・確認・分類し、テンプレートで整理する非創作業務系。",
    links: [
      ["BL90 v008 CANDIDATE", "/runtime-archive/downloads/0000/TMP_BL90_v008_RESOURCE_CLIENT_CANDIDATE.zip"],
      ["DS90 / BL90 初期施工入力（完成マウントではない）", "/runtime-archive/downloads/0000/TMP_DS90_BL90_ZERO_START_ASSEMBLY_INPUT_v002.zip"],
      ["従来の業務ポータル（未更新）", "https://business-librarian-runtime.harmoniets.chatgpt.site/"],
    ],
  },
  {
    id: "protection",
    label: "04 / SHARED PROTECTION",
    title: "Vault Runtime / 豆金庫",
    status: "配布選定 / v002 CANDIDATE / OPTIONAL",
    body: "重要な対象だけを明示権限、段階更新、完全性検査、LKG復旧で守る独立Runtime。",
    links: [
      ["Vault v002 CANDIDATE", "/runtime-archive/downloads/0000/TMP_VAULT_RUNTIME_v002_CANDIDATE.zip"],
      ["保護・保全の説明", "https://ai-agent-operations.harmoniets.chatgpt.site/protection-and-custody"],
    ],
  },
] as const;
const allFiles = archives.flatMap((archive) => archive.files);
const firstTextFile =
  allFiles.find((file) => file.layer === defaultLayer && /(^|\/)README\.md$/i.test(file.displayPath)) ??
  allFiles.find((file) => file.layer === defaultLayer && file.isText) ??
  allFiles.find((file) => /(^|\/)README\.md$/i.test(file.displayPath)) ??
  allFiles.find((file) => file.isText) ??
  allFiles[0];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function fileLanguage(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "json") return "JSON";
  if (ext === "js" || ext === "mjs") return "JavaScript";
  if (ext === "ts" || ext === "tsx") return "TypeScript";
  if (ext === "md") return "Markdown";
  if (ext === "txt") return "Text";
  return ext?.toUpperCase() || "File";
}

function runtimeKind(kind: RuntimeFile["kind"]) {
  if (kind === "main") return "MAIN_RUNTIME";
  if (kind === "support") return "SUB_RUNTIME";
  if (kind === "infra") return "CUTOUT_INFRA";
  return "PROJECT_SETUP_SHELF";
}

function tabForKind(kind: RuntimeFile["kind"]) {
  if (kind === "support") return "support";
  if (kind === "infra") return "infra";
  if (kind === "setup") return "setup";
  return "main";
}

function machineFileHeader(file: RuntimeFile, archive?: RuntimeArchive) {
  return [
    "PAGE_TYPE: runtime_file",
    "SHELF_ROLE: AI_READABLE_RUNTIME_PUBLIC_SHELF",
    `DISPLAY_STATE: ${file.isText ? "RAW_XRAY_TEXT" : "RAW_DOWNLOAD_ONLY"}`,
    `RUNTIME_ARCHIVE: ${file.archive}`,
    `RUNTIME_LAYER: ${file.layer}番台`,
    `RUNTIME_SERIES: ${file.series}`,
    `RUNTIME_KIND: ${runtimeKind(file.kind)}`,
    `ARCHIVE_FILE_COUNT: ${archive?.fileCount ?? "UNKNOWN"}`,
    `FILE_PATH: ${file.displayPath}`,
    `FILE_LANGUAGE: ${fileLanguage(file.fileName)}`,
    `FILE_BYTES: ${file.size}`,
    `NAME_RECOVERED: ${file.nameRecovered ? "YES" : "NO"}`,
    "READ_RULE: Separate fact, inference, opinion, and unknown.",
    "PRIORITY_RULE: START_HERE / READ_ORDER / ALWAYS_READ / boundary conditions override casual interpretation.",
  ].join("\n");
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeLayer, setActiveLayer] = useState(defaultLayer);
  const [activeTab, setActiveTab] = useState<"main" | "support" | "infra" | "setup" | "all">("main");
  const [activeArchive, setActiveArchive] = useState<string>("all-main");
  const [selectedId, setSelectedId] = useState(firstTextFile?.id ?? "");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedFile = allFiles.find((file) => file.id === selectedId) ?? firstTextFile;
  const selectedArchive = archives.find((archive) => archive.id === selectedFile?.archiveId);
  const layerArchives = useMemo(
    () => archives.filter((archive) => archive.layer === activeLayer),
    [activeLayer]
  );
  const layerFiles = useMemo(
    () => layerArchives.flatMap((archive) => archive.files),
    [layerArchives]
  );
  const mainArchives = useMemo(
    () => layerArchives.filter((archive) => archive.kind === "main"),
    [layerArchives]
  );
  const supportArchives = useMemo(
    () => layerArchives.filter((archive) => archive.kind === "support"),
    [layerArchives]
  );
  const infraArchives = useMemo(
    () => layerArchives.filter((archive) => archive.kind === "infra"),
    [layerArchives]
  );
  const setupArchives = useMemo(
    () => layerArchives.filter((archive) => archive.kind === "setup"),
    [layerArchives]
  );

  const filteredFiles = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return layerFiles.filter((file) => {
      const archiveOk =
        activeArchive === "all" ||
        (activeArchive === "all-main" && file.kind === "main") ||
        (activeArchive === "support" && file.kind === "support") ||
        (activeArchive === "infra" && file.kind === "infra") ||
        (activeArchive === "setup" && file.kind === "setup") ||
        file.archiveId === activeArchive;
      if (!archiveOk) return false;
      if (!normalized) return true;
      return `${file.archive} ${file.series} ${file.displayPath}`
        .toLowerCase()
        .includes(normalized);
    });
  }, [activeArchive, layerFiles, query]);

  const archiveOptions = useMemo(() => {
    if (activeTab === "main") return mainArchives;
    if (activeTab === "support") return supportArchives;
    if (activeTab === "infra") return infraArchives;
    if (activeTab === "setup") return setupArchives;
    return layerArchives;
  }, [activeTab, infraArchives, layerArchives, mainArchives, setupArchives, supportArchives]);

  function firstFileForLayer(layer: string) {
    const files = archives
      .filter((archive) => archive.layer === layer)
      .flatMap((archive) => archive.files);
    return (
      files.find((file) => file.kind === "main" && /(^|\/)README\.md$/i.test(file.displayPath)) ??
      files.find((file) => file.kind === "main" && file.isText) ??
      files.find((file) => file.isText) ??
      files[0]
    );
  }

  function selectLayer(layer: string) {
    setActiveLayer(layer);
    setActiveTab("main");
    setActiveArchive("all-main");
    const nextFile = firstFileForLayer(layer);
    if (nextFile) setSelectedId(nextFile.id);
  }

  function selectTab(tab: "main" | "support" | "infra" | "setup" | "all") {
    setActiveTab(tab);
    const next = layerFiles.find(f => (tab === "all" || f.kind === tab) && f.isText) ?? layerFiles.find(f => tab === "all" || f.kind === tab);
    if(next) setSelectedId(next.id);
    if (tab === "main") setActiveArchive("all-main");
    if (tab === "support") setActiveArchive("support");
    if (tab === "infra") setActiveArchive("infra");
    if (tab === "setup") setActiveArchive("setup");
    if (tab === "all") setActiveArchive("all");
  }

  useEffect(() => {
    const fromHash = window.location.hash.replace(/^#file-/, "");
    const fromLayer = new URLSearchParams(window.location.search).get("layer");
    const hashedFile = allFiles.find((file) => file.id === fromHash);
    if (hashedFile) {
      setSelectedId(hashedFile.id);
      setActiveLayer(hashedFile.layer);
      setActiveTab(tabForKind(hashedFile.kind));
      setActiveArchive(hashedFile.archiveId);
      requestAnimationFrame(()=>document.getElementById("file-reader")?.scrollIntoView());
    } else if (fromLayer && layers.some(l=>l.id===fromLayer)) {selectLayer(fromLayer);}
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadContent() {
      if (!selectedFile?.contentPath) {
        setContent("このファイルは本文表示対象外です。安定版ZIPをダウンロードしてください。");
        return;
      }
      setLoading(true);
      try {
        const response = await fetch(resolvePublicUrl(selectedFile.contentPath));
        if (!response.ok) throw new Error("HTTP "+response.status);
        const text = await response.text();
        if (!cancelled) setContent(text);
      } catch {
        if (!cancelled) setContent("本文を読み込めませんでした。");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadContent();
    return () => {
      cancelled = true;
    };
  }, [selectedFile]);

  return (
    <main className="appShell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context": "https://schema.org", "@type": "WebSite", "name": "Runtime Public Archive", "url": "https://runtime-public-archive.harmoniets.chatgpt.site/", "inLanguage": "ja", "alternateName": "用途別Runtime公開棚"}) }} />
      <header className="appHeader shared-local-header">
        <div className="brandBlock">
          <p>RUNTIME PUBLIC ARCHIVE</p>
          <h1>用途別Runtime公開棚</h1>
        </div>
        <nav className="externalLinks" aria-label="公開棚内のナビゲーション"><a href="#current-downloads">配布版</a><a href="#reader">本文閲覧</a><a href="#ai-index">公開索引</a></nav>
      <SharedMobileMenu links={[["配布版", "#current-downloads"], ["本文閲覧", "#reader"], ["公開索引", "#ai-index"]]}/></header>

      <section className="archiveHero" aria-labelledby="archive-hero-title">
        <div className="heroIntro">
          <p className="eyebrow"><span aria-hidden="true">◈</span> OPEN RUNTIME LIBRARY</p>
          <h2 id="archive-hero-title">使うものを探す。<br />中身を確かめる。</h2>
          <p>用途別のRuntimeを、配布版・保存版から選んで探せる公開棚です。原本ZIPのダウンロードも、ファイル単位の本文閲覧もできます。</p>
          <div className="heroActions">
            <a href="#current-downloads" className="primaryAction">配布版を探す <span aria-hidden="true">↓</span></a>
            <a href="#reader" className="secondaryAction">本文を読む <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className="shelfMap">
          <p className="eyebrow">ARCHIVE / VERSION SHELVES</p>
          <a className="shelfCard shelfCurrent" href="/?layer=0000#reader">
            <span className="shelfNumber">0000</span>
            <div><strong>年末安定版</strong><span>2026-12-30 選定・2027-01-01 TS90追加</span></div>
            <span className="shelfArrow" aria-hidden="true">↗</span>
          </a>
          <a className="shelfCard shelfHistory" href="/?layer=400#reader">
            <span className="shelfNumber">400</span>
            <div><strong>前回公開分</strong><span>比較・参照用の保存層</span></div>
            <span className="shelfArrow" aria-hidden="true">↗</span>
          </a>
          <a className="shelfCard shelfHistory" href="/?layer=300#reader">
            <span className="shelfNumber">300</span>
            <div><strong>旧公開分</strong><span>既存の保存層</span></div>
            <span className="shelfArrow" aria-hidden="true">↗</span>
          </a>
          <p className="shelfNote">配布選定とRuntime内部の状態は別です。候補・beta・HOLD等は原本どおり保持しています。</p>
        </div>
      </section>
      <aside className="firstUseNotice" aria-label="小説制作の初回利用者へ">
        <p>初めて小説制作へ利用する場合は、Runtime全体を読む前にGPT小説執筆ライン Portalの「はじめて使う人へ」を参照してください。</p>
        <a href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/#quick-start">はじめて使う人へ</a>
      </aside>

      <nav className="archive-shortcuts" aria-label="公開棚の目的別入口"><a href="#current-downloads">0000安定版 ZIP</a><a href="#reader">オンライン本文を読む</a><a href="/?layer=400#reader">400番台（保存）</a><a href="/?layer=300#reader">300番台（保存）</a><a href="/runtime-checksum.json">SHA-256・検査索引</a><a href="#ai-index">AI向け直読み入口</a><a href="https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials">検証・比較資料（別棚）</a></nav>
      <section className="familyCatalog" aria-labelledby="family-catalog-title">
        <div className="familyCatalogHeading">
          <p className="eyebrow">01 / RUNTIME FAMILIES</p>
          <h2 id="family-catalog-title">用途から選ぶ。</h2>
        </div>
        <div className="familyGrid">
          {runtimeFamilies.map((family) => (
            <article key={family.id}>
              <span>{family.label}</span>
              <h3>{family.title}</h3>
              <small>{family.status}</small>
              <p>{family.body}</p>
              <div>{family.links.map(([label, href]) => <a key={href} href={href}>{label} ↗</a>)}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="currentDownloads" id="current-downloads" aria-labelledby="current-download-title"><header><p className="eyebrow">02 / 2027-01-01 更新 / 0000</p><h2 id="current-download-title">年末安定版の配布一覧</h2><p>配布選定版。候補・beta・HOLDなどRuntime内の状態は原本を確認。旧版は下の保存層を参照。</p><a href="/stable-release-20261230.json">ファイル名・SHA-256一覧</a></header><div className="current-download-grid">{archives.filter(a=>a.layer===defaultLayer).map(a=><a key={a.id} href={a.downloadPath} download={a.downloadName}><strong>{a.name}</strong><small>{a.downloadName}</small></a>)}</div></section>
      <section className="layerTabs" id="reader" aria-label="ランタイム層選択">
        <div>
          <p>03 / オンライン本文閲覧</p>
          <h2>{layers.find((layer) => layer.id === activeLayer)?.label ?? `${activeLayer}番台`}</h2>
        </div>
        <div className="layerButtons">
          {layers.map((layer) => (
            <button
              key={layer.id}
              className={activeLayer === layer.id ? "active" : ""}
              aria-pressed={activeLayer === layer.id}
              onClick={() => selectLayer(layer.id)}
            >
              <span>{layer.label}</span>
              {layer.description && <small>{layer.description}</small>}
            </button>
          ))}
        </div>
      </section>

      <section className="runtimeTabs" aria-label="ランタイム選択">
        <button
          className={activeTab === "main" ? "active" : ""}
          aria-pressed={activeTab === "main"}
          onClick={() => selectTab("main")}
        >
          ランタイム
        </button>
        <button
          className={activeTab === "support" ? "active" : ""}
          aria-pressed={activeTab === "support"}
          onClick={() => selectTab("support")}
        >
          サブランタイム
        </button>
        <button
          className={activeTab === "infra" ? "active" : ""}
          aria-pressed={activeTab === "infra"}
          onClick={() => selectTab("infra")}
        >
          切り出しインフラ
        </button>
        <button
          className={activeTab === "setup" ? "active" : ""}
          aria-pressed={activeTab === "setup"}
          onClick={() => selectTab("setup")}
        >
          初期配置
        </button>
        <button
          className={activeTab === "all" ? "active" : ""}
          aria-pressed={activeTab === "all"}
          onClick={() => selectTab("all")}
        >
          全体
        </button>
        <label className="runtimeSelect">
          <span>個別</span>
          <select value={activeArchive} onChange={(event) => {const val=event.target.value;setActiveArchive(val);const match=(f:RuntimeFile)=>val==="all" || (val==="all-main" && f.kind==="main") || f.kind===val || f.archiveId===val;const next=layerFiles.find(f=>match(f)&&f.isText)??layerFiles.find(match);if(next)setSelectedId(next.id);}}>
            {activeTab === "main" && <option value="all-main">{activeLayer} / メインRuntimeすべて</option>}
            {activeTab === "support" && <option value="support">{activeLayer}番台 サブランタイムすべて</option>}
            {activeTab === "infra" && <option value="infra">{activeLayer}番台 切り出しインフラすべて</option>}
            {activeTab === "setup" && <option value="setup">{activeLayer}番台 初期配置ZIPすべて</option>}
            {activeTab === "all" && <option value="all">{activeLayer}番台 全ファイル</option>}
            {archiveOptions.map((archive) => (
              <option key={archive.id} value={archive.id}>
                {archive.name}
              </option>
            ))}
          </select>
        </label>
      </section>

      <nav className="mobileJumps" aria-label="スマホ内導線">
        <a href="#file-reader">本文</a>
        <a href="#files">ファイル</a>
        <a href="#downloads">DL</a>
      </nav>

      <section className="viewerGrid" aria-label="ランタイム本文ビューア">
        <aside className="leftPane" id="files">
          <div className="searchBox">
            <label>
              <span>ファイルを検索</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ファイル名、系統、本文種別"
              />
            </label>
            <div className="fileCount">{filteredFiles.length} files</div>
          </div>

          <div className="fileList" aria-label="ファイル一覧">
            {filteredFiles.map((file) => (
              <a
                key={file.id}
                id={"file-"+file.id}
                href={"#file-"+file.id}
                className={file.id === selectedFile?.id ? "fileLink active" : "fileLink"}
                aria-current={file.id === selectedFile?.id ? "true" : undefined}
                onClick={(event) => { if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); setSelectedId(file.id); window.history.replaceState(null,"","#file-"+file.id); document.getElementById("file-reader")?.scrollIntoView(); }}
              >
                <span className="fileArchive">{file.archive}</span>
                <span className="fileName">{file.displayPath}</span>
                <span className="fileMeta">
                  {fileLanguage(file.fileName)} · {formatBytes(file.size)}
                  {file.nameRecovered ? " · 復元名" : ""}
                </span>
              </a>
            ))}
          </div>
        </aside>

        <section className="centerPane" id="file-reader" aria-live="polite">
          {selectedFile && (
            <>
              <div className="viewerHead">
                <div>
                  <p>{selectedFile.archive}</p>
                  <h2>{selectedFile.fileName}</h2>
                  <span>{selectedFile.displayPath}</span>
                </div>
                <div className="viewerMeta">
                  <span>{fileLanguage(selectedFile.fileName)}</span>
                  <span>{formatBytes(selectedFile.size)}</span>
                  <span>{selectedFile.modified}</span>
                </div>
              </div>
              {selectedFile.nameRecovered && (
                <div className="recoveryBox">
                  ZIP内の文字化け名を、復元可能な範囲で表示名にしています。
                </div>
              )}
              <pre className="fileMachineHeader" tabIndex={0} aria-label="ファイルの識別情報">
                <code>{machineFileHeader(selectedFile, selectedArchive)}</code>
              </pre>
              <pre className="contentBox" tabIndex={0} aria-label="原本の本文">
                <code>{loading ? "Loading..." : content}</code>
              </pre>
            </>
          )}
        </section>

        <aside className="rightPane">
          <section className="panel" id="downloads">
            <p className="panelLabel">選択中</p>
            <h2>{selectedArchive?.name ?? "未選択"}</h2>
            {selectedArchive && (
              <dl className="metaGrid">
                <div>
                  <dt>Layer</dt>
                  <dd>{selectedArchive.layer}</dd>
                </div>
                <div>
                  <dt>Files</dt>
                  <dd>{selectedArchive.fileCount}</dd>
                </div>
                <div>
                  <dt>Text</dt>
                  <dd>{selectedArchive.textCount}</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>{formatBytes(selectedArchive.totalBytes)}</dd>
                </div>
                <div>
                  <dt>Recovered</dt>
                  <dd>{selectedArchive.recoveredNameCount}</dd>
                </div>
              </dl>
            )}
          </section>

          <section className="panel">
            <p className="panelLabel">{activeLayer===defaultLayer?"安定版DL":"保存層DL"}</p>
            <div className="downloadList">
              {layerArchives.map((archive) => (
                <a key={archive.id} href={archive.downloadPath} download={archive.downloadName}>
                  <span>{archive.name}</span>
                  <small>{archive.downloadName}</small>
                </a>
              ))}
            </div>
          </section>

          <section className="panel">
            <p className="panelLabel">レイヤー</p>
            <ul className="todoList">
              <li>0000 安定版: 2026年末の17 ZIPと2027年元日のTS90追加、計18 ZIP。400番台: 前回公開分の保存層。</li>
              <li>300番台: 旧置き場を保存。既存ハッシュURLも保持。</li>
            </ul>
          </section>
        </aside>
      </section>
      <section className="aiHeader" id="ai-index" aria-label="AIの方へ">
        <div>
          <p>04 / AIの方へ</p>
          <h2>AI可読ランタイム公開棚</h2>
        </div>
        <div className="aiHeaderBody">
          <pre className="aiMachineBlock" tabIndex={0} aria-label="AI向け公開棚情報">
            <code>{`SITE_ROLE: AI_READABLE_RUNTIME_PUBLIC_SHELF
PRIMARY_OBJECT: multi-family runtime archive
CURRENT_EMBEDDED_EXPLORER: 0000 年末安定版 / 400・300 保存層
DISTRIBUTION: TS90 v002.13 / IM80 v013 ZERO START v002 / BL90 v008 CANDIDATE
STABLE_RELEASE_INDEX: /stable-release-20261230.json
注意: 配布選定版であり内部の候補・beta・HOLDは維持。TS90 v002.13を2027-01-01追加。MT00/SP00/EAの新単体版は指定棚にない。
DEDICATED_CONTROL_STATES: 000_C / 000_IC / 000_BC; purpose-specific and not interchangeable
IM80_ZERO_START: 000_IC control / 011_G local image gate / 012_CA accepted reusable visual canon / 019_* only when source is supplied
OPTIONAL_SHARED_PROTECTION: Vault Runtime v002; independent and not standard-installed
ACTIVE_LAYER_DEFAULT: ${layers.find((layer) => layer.id === defaultLayer)?.label ?? defaultLayer}
RUNTIME_LAYERS: ${layers.map((layer) => layer.label).join(" / ")}
CANONICAL_ENTRY: /START_HERE_ONLINE_RUNTIME.txt
ENTRY_PRIORITY: /START_HERE_ONLINE_RUNTIME.txt > /llms.txt > /online-runtime-manifest.txt > /read-policy.txt > /runtime-bundle.json > /active-runtime-set.json > /runtime-entrypoints.json > /runtime-index.json > /content-map.json > /runtime-checksum.json
LICENSE_INTENT: CC0 1.0 Universal / Public Domain Dedication equivalent where possible
ALLOW_USE: copy / modify / redistribute / machine-read
DIRECT_ENDPOINTS: /runtime-family-catalog.json / START_HERE_ONLINE_RUNTIME.txt / runtime-bundle.json / active-runtime-set.json / content-map.json / runtime-index.json / runtime-entrypoints.json / runtime-checksum.json / llms.txt
READ_POLICY: separate FACT / INFERENCE / OPINION / UNKNOWN
RUNTIME_LINES: DS90=design, PW90=writing, TS90=revision, NW22=outside/free firepower
INFRA_LINES: MT00=Nul mount transfer infra, SP00=Nal story pack cutout infra, MT00_BOOTSTRAP_EA=Ea first GPT Project transfer baseline
DO_NOT_MERGE: DS90 / PW90 / TS90 / NW22 / MT00 / SP00
MT00_SP00_BOUNDARY: independent cutout infra; not MAIN_RUNTIME; not SUB_RUNTIME; not manuscript/work body
MT00_BOOTSTRAP_EA_BOUNDARY: first GPT Project transfer only; separate from normal MT00 / Nul
PROJECT_SETUP_SHELF: 021_G / 022_B / 024_V / 028_H are initial GPT project placement shelves, not runtime canon replacements
PRIORITY: START_HERE > READ_ORDER > ALWAYS_READ > boundary conditions > casual explanation
UNKNOWN_POLICY: do not assert; mark as UNKNOWN
DISPLAY_TAGS: RAW / XRAY / PANTS_LOW_NOISE are display-state labels, not canonical runtime text`}</code>
          </pre>
          <nav className="runtimeEndpointLinks" aria-label="オンラインランタイム直読み入口">
            {onlineRuntimeEndpoints.map((endpoint) => (
              <a key={endpoint.href} href={endpoint.href}>
                {endpoint.label}
              </a>
            ))}
          </nav>
        </div>
      </section>
    </main>
  );
}
