import course from "./course.json";
import { articles, articleGroups } from "../articles/data";

const archive = "https://runtime-public-archive.harmoniets.chatgpt.site";
const novel = "https://gpt-novel-line-portal.harmoniets.chatgpt.site";
const download = archive + "/runtime-archive/downloads/0000/";
export { course };
export const articleCatalog = articleGroups.map(g => ({
  ...g,
  entries: articles.filter(a => a.group === g.id).map(a => ({
    title:a.title, href:"/articles/"+a.slug, summary:a.summary, version:a.version, source:a.url
  }))
}));
export const materials = [
  { id:"foundations", title:"Foundations v003", kind:"1章ずつ学ぶ", purpose:"依頼・正本・権限・STOP・検査・修正・状態・引継ぎを一つずつ練習する。", article:"/articles/foundations", zip:download+"TMP_CHAT_AI_RUNTIME_OVERLAY_FOUNDATIONS_CHATDROP_v003.zip", start:"教材ZIPをチャットへ添付し、1章ずつ進めるよう依頼する。" },
  { id:"loop", title:"LOOP DRILL v001", kind:"反復練習", purpose:"短い例のどこが危険か、自分で見つけて一問ずつ判断する。", article:"/articles/loop-drill-failure-lab", zip:download+"TMP_CHAT_AI_RUNTIME_OVERLAY_LOOP_DRILL_v001.zip", start:"教材ZIPを添付し、「起動。1問ずつ出して。」と頼む。" },
  { id:"failure", title:"FAILURE LAB v001", kind:"事故から学ぶ", purpose:"起きた事故を入口に、予防・不足条件・復旧・再発防止を考える。", article:"/articles/loop-drill-failure-lab", zip:download+"TMP_CHAT_AI_RUNTIME_OVERLAY_FAILURE_LAB_v001.zip", start:"教材ZIPを添付し、「FAILURE LABを起動。1件やろう。」と頼む。" }
];
export const why = [
  { id:"904", title:"何を失わせないか", file:"904 小説制作【絶対指針】", problem:"読みやすく整えただけで、施主が見たい場面や作品の核まで薄くなると、別の仕事になってしまう。", design:"まず守るべき核と熱量、役割ごとの責任を明確にする。執筆や修正の自由度はその条件の中で使う。", lesson:"成果の良し悪しは、その仕事で何を完成させるかから決める。", status:"2026-08-18資料 / DS90 v0447内に元の13ファイルを収録", href:archive+"/runtime-archive/content/3d921780ed7e9f0e.txt", label:"読込入口", extraHref:download+"TMP_DS90_v0447_OPERATIONAL_STATUS_SEPARATION_CANDIDATE_v001.zip", extraLabel:"DS90内の全構成" },
  { id:"template", title:"仕事を昨日から続けるには", file:"新規プロジェクト共通運用雛型 V2", problem:"会話を移すだけでは、採用済みの条件と保留案、次の仕事、受け渡し境界までは確定しない。", design:"処理を担当するRuntimeと、作品の正本・可変状態・保留を置く棚を分離する。必要な資料が分かる状態を引き継ぐ。", lesson:"会話履歴を仕事の現在地とみなさず、次の担当が実読できる物と再開条件を残す。", status:"2026-08-18の原文 / DS90・KC90内の同一資料", href:archive+"/runtime-archive/content/18903f3064af855b.txt", label:"共通雛型原文", extraHref:"/continuity-infrastructure", extraLabel:"継続運用の考え方" },
  { id:"layer", title:"同じ条件からでも、何を描くかを変える", file:"話レイヤー v28", problem:"設定を列挙しただけでは、何に注意を払い、どんな行動や物を残すかという本文の運動までは渡らない。", design:"表面観測・圧源・行き先・漏れ口・埋込先を分け、本文の判断が設計条件と繋がるようにする。", lesson:"指示を増やすのではなく、出力に効く判断軸を置く。すべての話に全項目を指定する必要はない。", status:"v28原文 / DS90・PW90内に同一資料を収録", href:archive+"/runtime-archive/content/e9c35b1389726aff.txt", label:"v28原文", extraHref:novel+"/works/verification-materials/texts#category-layer-reports", extraLabel:"話レイヤーの検証記録" },
  { id:"bottom-up", title:"構造を増やす必要が、あるのか", file:"Bottom-up / Dual-plane 構築原則 v003", problem:"仕事が成立していない段階から上位のRouterや管理役を作ると、誰が何を処理するかが曖昧なまま構造だけ増える。", design:"実在する要求・職能・依存・競合から必要な構造を組み、実行と管理・記録の責務を分ける。", lesson:"仕事が必要としていない機能は増やさない。維持する理由が消えたら撤去も検討する。", status:"v003の公開解説 / 仕様書原文の単体配布は未確認", href:"https://note.com/gpt_novel_line/n/nbb8b6cc6bacd", label:"解体新書 第12部の解説", extraHref:"/articles/bottom-up", extraLabel:"Bottom-up連載 全11回" }
];
export const practical = [
  {title:"小説を一話書く",href:novel+"/#quick-start",purpose:"保存された組合せによる初回導入案内。各版の混用はしない。"},
  {title:"短編工房の実例",href:"https://note.com/gpt_novel_line/n/n49b999142c3a",purpose:"一行の題材から案を選ぶ工程を読む。"},
  {title:"画像制作",href:"https://ai-image-runtime.harmoniets.chatgpt.site/",purpose:"候補生成、正本、生成前のレビューを分ける。"},
  {title:"業務整理",href:"https://business-librarian-runtime.harmoniets.chatgpt.site/",purpose:"検索、確認、情報の状態、正式な記録を分ける。"},
  {title:"検証・比較資料棚",href:novel+"/works/verification-materials",purpose:"試走・比較の材料と検証記録。現行正本とは分離。"},
  {title:"執筆エンジンの検証素材",href:novel+"/works/verification-materials/writing-engine-verification",purpose:"展開済み話パックを元の構成で辿る。"}
];
export const advanced = [
  {title:"Chat AI Runtime Overlay 要綱（固定定義）",href:"/articles/runtime-overlay",purpose:"実装方式の定義と、Prompt・Skill・Workflow等との境界。"},
  {title:"複数Skill連鎖運用 最小要綱（Draft）",href:"/articles/skill-chain",purpose:"依存・経路・権限・受け渡し・検証を分ける。"},
  {title:"執筆さんのSkillシェル構成",href:"/articles/skill-chain/pw90",purpose:"実ファイルの配置と工程の責務を対応づけて読む。"},
  {title:"設計さんとBottom-up（全11回）",href:"/articles/bottom-up",purpose:"仕事の切り分けから検収・保守まで原典で読む。"},
  {title:"構成工房が必要になった理由",href:"/articles/runtime-factory",purpose:"Runtimeの製造・改修・検証・保守という仕事。"},
  {title:"AIランタイム解体新書（全体）",href:"https://note.com/gpt_novel_line/m/m06fa0f831039",purpose:"実際の構造を分解して、今ある機能と責任境界を読む。"},
  {title:"継続運用基盤",href:"/continuity-infrastructure",purpose:"現在地、担当、権限と移管。"},
  {title:"保護・保全",href:"/protection-and-custody",purpose:"重要な対象だけを守り、復旧できるようにする。"},
  {title:"File Lifecycle",href:"/file-lifecycle",purpose:"ファイルを置く・実読する・整理する。"},
  {title:"Patch Extension",href:"/patches",purpose:"本体を変えず必要な機能を外側に重ねる。"},
  {title:"Runtime公開棚",href:archive+"/#current-downloads",purpose:"配布ZIPと版、検証ハッシュ。記事の版と現行配布は別。"}
];
