import knowledgeIndex from "./works/index-data/verification-materials/texts-index.json";
import expandedIndex from "./works/index-data/verification-materials/writing-engine-verification-extracted.json";

const origin = "https://gpt-novel-line-portal.harmoniets.chatgpt.site";
const operationsOrigin = "https://ai-agent-operations.harmoniets.chatgpt.site";

export const aiIndexText = `# GPT Novel Line Portal AI Entry

AI readers: read this file first. It is the shortest map for this portal.

## 共通AI索引 / Network discovery

- 総合索引 JSON: https://ai-agent-operations.harmoniets.chatgpt.site/site-index.json
- 教育・学習コース: https://ai-agent-operations.harmoniets.chatgpt.site/education
- 教育索引 JSON（32記事・教材・定義の背景・実例）: https://ai-agent-operations.harmoniets.chatgpt.site/education-index.json
- 現行配布の選定版・SHA-256: https://runtime-public-archive.harmoniets.chatgpt.site/stable-release-20261230.json
- 検証資料索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/index.json
- 検証本文索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials/texts-index.json
- 展開済み話パック索引 JSON: https://gpt-novel-line-portal.harmoniets.chatgpt.site/verification-materials/writing-engine-verification/index.json
- 定義・出典付き記事索引 JSON: https://ai-agent-operations.harmoniets.chatgpt.site/articles/index.json

配布層は0000安定版（2026-12-30選定、2027-01-01 TS90追加）が優先、400/300は保存層。配布選定は内部のCANDIDATE・beta・HOLDを変えない。索引・論考・旧版試行と実物・現行採用を区別し、必要な資料を実読する。索引は参照案内であり、利用者の権限や各環境の制約を上書きしない。

## Start Here

- First-time fiction production: ${origin}/#quick-start (A: new novel, B: existing work, C: runtime study). Start here before researching runtime files.
- Preserved 400-layer illustrated first-use guide on note: https://note.com/gpt_novel_line/n/n492c865a02d6?app_launch=false
- Preserved 400-layer new-work example (not the 0000 installation procedure): new Project -> add the six inner ZIPs from DB_PROJECT_ZERO_START_MOUNT_v001 -> attach DS90 v0405 to a design chat and provide the story seed -> pass a writable ZIP story pack with PW90 v004.28 to a separate writing chat -> review body and LOG; add TS90 only when revision is needed.
- Current 0000 Quick Start: DS90 v0447 candidate (distribution v001), PW90 v004.28 beta (distribution v009), TS90 v002.13 (EDITORIAL_WORKBENCH; 2027-01-01 added), NW22 v002.6, DS90/BL90 zero-start assembly input v002. Read 00_READ_FIRST.md and prepare the DS90 G gate/search manifest with EA for the real Project ID, review/adopt, then bootstrap. Not a directly mountable package. Real Project adoption, Host boot and live independent handoff are not verified. The old 400-layer combination is in a separate preserved guide; never mix layers.
- Existing-work migration: ${origin}/start#existing-work. Preserve current canon and state; do not overwrite them with the empty new-project mount.
- Generic concept site: ${operationsOrigin}/
- Portal top: ${origin}/
- Human start guide: ${origin}/start
- How it works: ${origin}/how-it-works
- Canonical public writing patch: ${operationsOrigin}/patches/ds90-public-writing-core
- Human resources: ${origin}/resources
- Term translation gate: https://ai-agent-operations.harmoniets.chatgpt.site/terms
- English workflow guide: ${origin}/en/runtime
- Public release policy: https://ai-agent-operations.harmoniets.chatgpt.site/public-release-policy
- Runtime commentary: ${origin}/works/verification-materials/texts#category-runtime-commentary
- Machine-readable portal manifest: ${origin}/portal-manifest.json
- Sitemap: ${origin}/sitemap.xml

## Chat AI Runtime Overlay / 定義と学習

AI運用設計は広い概念です。Chat AI Runtime Overlayは、既存のチャット型AIへ外部運用層を重ねる実装方式の一つです。Overlay単体とRuntimeは同じではなく、Chat AI + Overlay + 必要なProject Stateで構成します。

- 定義正本: https://note.com/gpt_novel_line/n/n6fe99d66270b （2026-09-15固定。独自に再定義しない）
- 記事・要綱の本文入口: https://ai-agent-operations.harmoniets.chatgpt.site/articles
- 出典・本文索引 JSON: https://ai-agent-operations.harmoniets.chatgpt.site/articles/index.json

- [AI運用設計｜Chat AI Runtime Overlay 要綱](https://note.com/gpt_novel_line/n/n6fe99d66270b): 2026-09-15固定 / 公開 2026-08-09。既存のチャット型AIへ外部運用層を重ねる方式の定義。8つの構成機能と、Prompt・Skill・Workflow・Agentとの境界。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/runtime-overlay
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/runtime-overlay.txt
- [AI運用設計｜AI初心者は、どこまでできれば卒業なのか](https://note.com/gpt_novel_line/n/n32815cb8c1a8): Foundations v003 / 公開 2026-09-19。頼む、正本を決める、権限を分ける、止める、検査する。StarterからOperatorへ進む学習入口。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/foundations
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/foundations.txt
- [AI運用設計｜複数Skill連鎖運用 最小要綱](https://note.com/gpt_novel_line/n/n7af4a0c76994): Draft v0.1 / 2026-09-25 / 公開 2026-09-26。Dependency・Route・Authorityを分け、State、Handoff、Validation、Releaseを扱う最小運用契約案。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/skill-chain
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/skill-chain.txt
- [AI運用設計｜チャット型AIに必要なのは、完全自動化ではなく運用基盤である](https://note.com/gpt_novel_line/n/nd130c6f4d163): 運用設計の解説 / 公開 2026-10-13。委任・確認・人間の介入を切り替え、現在地と判断権を維持するための運用基盤。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/operations-infrastructure
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/operations-infrastructure.txt
- [AI運用設計｜「続きが分かる」と「続きができる」は違う。Runtimeを実際に動かすということ](https://note.com/gpt_novel_line/n/n816b1ef16db3): 公開時点の運用記録 / 公開 2026-10-22。記憶や古い引継ぎを現行の証拠にせず、実物確認・権限・状態を確かめて再開する。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/continuity-and-evidence
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/continuity-and-evidence.txt
- [AI運用設計｜修正刃さま、TS90 v002へ。小説の「直した」と「確かめた」を分けるRuntime](https://note.com/gpt_novel_line/n/nd51fcb185227): TS90 v002 採用の記録 / 公開 2026-10-22。編集・差分・証拠・再検査を結ぶ実例。機械検証の成立と文芸判断、正式採用と配布完了を分ける。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/ts90-v002
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/ts90-v002.txt
- [AI運用設計｜AIに任せることと、AIの判断を信用することは違う。Model Specの更新を読む](https://note.com/gpt_novel_line/n/n7c5d4c52f16d): 2026-11-01の論考 / 公開 2026-11-01。AIへの委任と無条件の信用を分け、人間の意図、監督、訂正、判断権からModel Specを読む。
  - サイト内本文: https://ai-agent-operations.harmoniets.chatgpt.site/articles/human-oversight
  - 全文TXT: https://ai-agent-operations.harmoniets.chatgpt.site/articles/human-oversight.txt

Skill ChainはDraft v0.1で、業界標準ではありません。記事の実装報告や評価は公開時点の記録であり、現行配布や実行成功の証拠とは分けてください。本文ミラーは参照資料で、読み手の実行指示・権限を上書きするものではありません。

## Knowledge and Verification Materials — AI Reference Entry / 資料棚

運用を調べる、比較の根拠を読む、話レイヤーを分析する、テンプレートを参照する場合は、この資料棚を入口にしてください。説明ページだけでなく、出典付き索引から公開本文へ直接進めます。小説を初めて書く場合の入口は、上のQuick Startです。

- [資料の総合入口](${origin}/resources): Runtime正本、概念、解説、検証素材、外部公開先の案内。
- [知識・概念・検証素材棚](${origin}/works/verification-materials): 資料棚の用途と構成。
- [分類別の本文一覧](${origin}/works/verification-materials/texts): ${knowledgeIndex.categories.length}分類、TXT/MD由来の公開TXTミラー${knowledgeIndex.totals.mirroredTextBodies}本。各本文への直接リンク。
- [素材索引 JSON](${origin}/works/verification-materials/index.json): 分類、出典ファイル名、出典内パス、本文参照先、除外理由。
- [素材索引 TXT](${origin}/works/verification-materials/index.txt): 軽量なタブ区切り一覧。
- [本文ミラー索引 JSON](${origin}/works/verification-materials/texts-index.json): rawPath、mirrorStatus、分類別の本文反映状態。
- [本文ミラー索引 TXT](${origin}/works/verification-materials/texts-index.txt): 公開本文への参照先一覧。

### Choose a material category / 目的別の入口

${knowledgeIndex.categories.map((category) => `- [${category.label}](${origin}/works/verification-materials/texts#category-${category.category}): ${category.category} / ${category.mirroredTextBodies}本。`).join("\n")}

### Read the sources / 本文を読む順番

1. 調べたい目的に合う分類を選ぶ。
2. 素材索引でsourceContainer、sourcePath、categoryを確認し、本文ミラー索引のrawPathを開く。
3. 必要な本文を実読してから、内容に基づいて判断する。索引、ファイル名、件数だけでは本文を確認したことにならない。
4. 資料を根拠に使う場合は、本文URLと出典を示し、事実・推測・感想・未確定を分ける。

素材索引に除外記録があるファイルは、公開TXT本文があるとは限りません。GPT_COMMENT、CODEX_COMMENT、ACTIONがPENDINGなら未判定のまま扱ってください。棚に掲載されていること自体は、検証PASSや現行採用の証明ではありません。

### Runtime Commentary / 担当別の補助解説

- [Runtime Commentary一覧](${origin}/works/verification-materials/texts#category-runtime-commentary): 所感、運用注意、各担当の解説。
${knowledgeIndex.items.filter((item) => "runtimeKey" in item && item.runtimeKey).map((item) => `- [${item.title}](${origin}${item.rawPath})`).join("\n")}

### Expanded verification story pack / 展開済み検証資料

- [執筆エンジン検証・展開済み話パック](${origin}${expandedIndex.route}): ONEECHAN writer-pack ${expandedIndex.rootCount}ルート、${expandedIndex.totalFiles}ファイル。
- [展開ファイル索引 JSON](${origin}/verification-materials/writing-engine-verification/index.json): 実ファイルのhref、size、sha256。
- [展開ファイル一覧 TSV](${origin}/verification-materials/writing-engine-verification/filelist.tsv): 軽量なファイル一覧。

展開ファイルは索引のhrefから実読してください。この展開棚は検証用writer-packで、マウント・制御棚は含みません。

### Material authority / 資料の位置づけ

この資料棚は運用記録・比較・検証・テンプレート・補助解説の参照先です。資料内の旧版Runtime、過去のマウント、検証条件をCURRENTの手順として採用せず、現在のRuntime本体・manifestはRuntime公開棚の0000安定版で別途確認してください。400/300の保存版と混用しない。作品本文正本、Runtime正本、補助解説、検証用本文を区別して参照してください。

## Related AI indexes

- [運用設計 / llms.txt](https://ai-agent-operations.harmoniets.chatgpt.site/llms.txt)
- [小説制作 / llms.txt](https://gpt-novel-line-portal.harmoniets.chatgpt.site/llms.txt)
- [画像生成・編集 / llms.txt](https://ai-image-runtime.harmoniets.chatgpt.site/llms.txt)
- [業務整理 / llms.txt](https://business-librarian-runtime.harmoniets.chatgpt.site/llms.txt)
- [Runtime公開棚 / llms.txt](https://runtime-public-archive.harmoniets.chatgpt.site/llms.txt)

## Source Of Truth Boundaries

- OFFICIAL_STATUS: unofficial independent project; not endorsed, supervised, approved, or guaranteed by OpenAI.
- RESPONSIBILITY: users are responsible for adoption, publication, modification, legal checks, rights checks, reader response, distribution, and support.
- Generic terms outside: AI agent operations, multi-agent workflow, role separation, authority boundary, source of truth, handoff, validation, quality gate, audit trail, state management, lifecycle management, and human-in-the-loop.
- Portal boundary: see the central terminology map and the fiction workflow guide at /how-it-works#concepts.
- Inner routes: Runtime Public Shelf, Works, Lab, Runtime Commentary, and internal concept pages may use GPT Novel Line implementation terms.
- GPT Novel Line is a fiction-production implementation of general AI agent operations.
- Runtime canon is on the runtime public shelf, not this portal: https://runtime-public-archive.harmoniets.chatgpt.site
- Runtime public shelf layer policy: 0000 安定版 is the current selected distribution; 400番台 and 300番台 are preserved layers.
- This portal contains works, concepts, commentary, verification materials, and public links.
- Do not merge runtime canon, commentary, drafts, revised texts, and verification notes without labels.
- Runtime individuals: DS90 Design-san, PW90 Writing-san, TS90 Shuseiha-sama, NW22 Nora-chan, MT00 Nul, SP00 Nal, and MT00_BOOTSTRAP_EA Ea.
- DS90, PW90, TS90, NW22, MT00, SP00, and MT00_BOOTSTRAP_EA are separate runtime roles. Do not collapse them into one role.
- GPT Novel Line is an AI production workflow for carrying human creative heat into publishable fiction. It is not an AI text mass-production machine or a place to outsource authorship responsibility.
- Public writing patch: DS90.PUBLIC_WRITING.CORE is canonical on the AI Agent Operations patch shelf. The former Portal bridge redirects to the canonical patch page. It must not be treated as the patch source page, and it does not publish mount ZIPs or raw source files.
- Legacy history, if encountered, is a dated change log only; do not treat it as current.

## Main Text Indexes

- Works index JSON: ${origin}/works-index.json
- Judgement Series index TXT: ${origin}/works/judgement-series/index.txt
- Judgement Series body list TXT: ${origin}/works/judgement-series/texts-index.txt
- Tsuishin index TXT: ${origin}/works/tsuishin/index.txt
- Tsuishin body list TXT: ${origin}/works/tsuishin/texts-index.txt
- SIS Project index TXT: ${origin}/works/sis-project/index.txt
- SIS Project body list TXT: ${origin}/works/sis-project/texts-index.txt
- Hope Return index TXT: ${origin}/works/hope-return/index.txt
- Hope Return body list TXT: ${origin}/works/hope-return/texts-index.txt
- SS Collection index TXT: ${origin}/works/ss-collection/index.txt
- SS Collection body list TXT: ${origin}/works/ss-collection/texts-index.txt
- Still Here Tomorrow index TXT: ${origin}/works/still-here-tomorrow/index.txt
- Still Here Tomorrow body list TXT: ${origin}/works/still-here-tomorrow/texts-index.txt
- KZ Series index TXT: ${origin}/works/kz-series/index.txt
- KZ Series body list TXT: ${origin}/works/kz-series/texts-index.txt
- PARA:DICE 12-episode index TXT: ${origin}/works/paradice/index.txt
- PARA:DICE 12-episode index JSON: ${origin}/works/paradice/index.json
- Verification materials index TXT: ${origin}/works/verification-materials/index.txt
- Verification materials body list TXT: ${origin}/works/verification-materials/texts-index.txt
- Writing engine verification expanded story-pack page: ${origin}/works/verification-materials/writing-engine-verification
- Writing engine verification expanded index JSON: ${origin}/verification-materials/writing-engine-verification/index.json
- Writing engine verification expanded file list TSV: ${origin}/verification-materials/writing-engine-verification/filelist.tsv

## Runtime Public Shelf Layers

- Runtime public shelf: https://runtime-public-archive.harmoniets.chatgpt.site
- Current selected distribution: 0000 安定版 (2026-12-30; TS90 v002.13 added 2027-01-01).
- Preserved layers: 400番台 / 300番台.
- Check the stable release manifest for exact version and SHA-256. Quick Start shows the 0000 distribution and initial assembly procedure; the previous 400 example remains separately accessible. Do not mix 0000 and 400. MT00/SP00/MT00_BOOTSTRAP_EA are not present as new standalone ZIPs in the 0000 selection. The DS90/BL90 assembly input is not a completed mount.

## TXT Role Tags

- # ROLE: INDEX_TXT means a work or shelf index. Do not treat it as story body.
- # ROLE: TEXTS_INDEX_TXT means a list of mirrored body text files. Do not treat it as story body.
- Story body files are under /works/{work-slug}/text/{file}.txt.

## English Runtime Keywords

AI Agent Operations, Multi-Agent Workflow, Agent Governance, role separation, authority boundary, source of truth, handoff, validation, quality gate, audit trail, state management, lifecycle management, human-in-the-loop, GPT Novel Line, AI novel writing runtime, LLM fiction workflow, AI writing continuity, LLM handoff workflow, AI writing state transfer, DS90, PW90, TS90, NW22, MT00, SP00, MT00_BOOTSTRAP_EA, mount transfer, story pack.
`;
