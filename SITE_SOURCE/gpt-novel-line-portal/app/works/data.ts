export type WorkShelf = {
  slug: string;
  title: string;
  aka?: string;
  shelfRole?: "work" | "knowledge";
  subWorks?: {
    label: string;
    title: string;
  }[];
  label: string;
  summary: string;
  status: string;
  slots: string[];
  indexLinks?: {
    label: string;
    href: string;
    description: string;
  }[];
  indexStats?: {
    total: number;
    includedTxt: number;
    excluded: number;
    note: string;
  };
};

export const workShelves: WorkShelf[] = [
  {
    slug: "short-collection-2",
    title: "2027日めくり月号短編集 第二期",
    aka: "短編集2期",
    label: "MAIN_2027",
    summary:
      "2027年メイン案件の短編集第二期。月号、話パック、正本、改稿、検証、組み合わせ札を分けて保管する。",
    status: "受け皿準備",
    slots: ["canonical", "revisions", "verification", "public-cards", "rejected"],
  },
  {
    slug: "kei",
    title: "契の外",
    aka: "契",
    label: "LONG_FORM",
    summary:
      "契の外の世界軸、話割り、正順・逆順検証、マウント移管ログを分ける長期作品棚。",
    status: "受け皿準備",
    slots: ["canonical", "chapter-plans", "layer-checks", "transfer-logs", "revisions"],
  },
  {
    slug: "nt90-workshop",
    title: "GPT小説執筆ライン 小説工房",
    aka: "NT90 / 小説工房",
    label: "WORLD_SIM",
    summary:
      "街シミュレーション、人物、組織、生活導線、本文候補、解説札を分けて置く。",
    status: "受け皿準備",
    slots: ["world", "characters", "episodes", "notes", "verification"],
  },
  {
    slug: "judgement-series",
    title: "判断シリーズ",
    aka: "判断 / 街 / 新判断",
    subWorks: [
      {
        label: "判断",
        title: "判断は正しさではないただ引き受け続けることだ",
      },
      {
        label: "街",
        title: "引き受けない日が続く街",
      },
      {
        label: "新判断",
        title: "誰が決めたか。引き受けたか。",
      },
    ],
    label: "TRANSFER_SOURCE",
    summary:
      "判断、街、新判断を含む作品群。派生作品への流用、比較、検証を分けて管理する。",
    status: "作品内_INDEXあり",
    slots: ["canonical", "city", "transfer", "verification", "notes"],
    indexStats: {
      total: 864,
      includedTxt: 697,
      excluded: 167,
      note: "画像は現段階で無視。プロジェクトマウントZIPと運営ZIPは作品棚から除外。街三版は未完結・改稿継続中として扱う。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/judgement-series/texts",
        description: "公開済みTXT本体へ直接到達するための一覧。AIクロールと目視確認の入口。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/judgement-series/index.json",
        description: "分類、件数、公開対象TXT、除外理由を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/judgement-series/index.txt",
        description: "Dropboxの作品内_INDEXから、TXT対象と除外対象を読める形にした一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/judgement-series/texts-index.json",
        description: "公開対象TXT 697件の本文ミラー予定地、分類、投入状態を機械向けに保持。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/judgement-series/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "tsuishin",
    title: "追伸は必ず。",
    aka: "追伸",
    label: "SEASONAL_CANON",
    summary:
      "追伸は必ず。の年度単位本文、改稿、移管パック、公開稿を一列で追えるようにする。",
    status: "正本TXT反映済み",
    slots: ["canonical", "revisions", "transfer-logs", "published", "notes"],
    indexStats: {
      total: 122,
      includedTxt: 121,
      excluded: 1,
      note: "_INDEX.txtは46本のみ記載。ZIP内TXT本体は121本あるため、正本流し込みとして全TXTを反映。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/tsuishin/texts",
        description: "追伸は必ず。の公開済みTXT本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/tsuishin/index.json",
        description: "ZIP内TXT、_INDEX記載有無、除外項目を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/tsuishin/index.txt",
        description: "0100_PS_PROJECTに同梱されていた元の_INDEX。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/tsuishin/texts-index.json",
        description: "追伸は必ず。TXT 121本の本文ミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/tsuishin/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "sis-project",
    title: "泣かせない係のおねぇちゃん、世界を盛りすぎる",
    aka: "おねぇちゃん / SIS_PROJECT",
    label: "SIS_CANON",
    summary:
      "泣かせない係のおねぇちゃん、世界を盛りすぎるの正本TXTを保管する作品棚。本文本体を直接参照できるようにする。",
    status: "正本TXT反映済み",
    slots: ["canonical", "episodes", "notes", "verification"],
    indexStats: {
      total: 82,
      includedTxt: 80,
      excluded: 2,
      note: "o8.zipは本文TXT本体ではないため現段階では除外記録。必要なら別棚で扱う。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/sis-project/texts",
        description: "泣かせない係のおねぇちゃん、世界を盛りすぎるの公開済みTXT本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/sis-project/index.json",
        description: "ZIP内TXT、_INDEX記載有無、除外項目を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/sis-project/index.txt",
        description: "0300_SIS_PROJECTに同梱されていた元の_INDEX。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/sis-project/texts-index.json",
        description: "泣かせない係のおねぇちゃん、世界を盛りすぎる TXT 80本の本文ミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/sis-project/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "hope-return",
    title: "ちゃんと戻る、っていう希望",
    label: "SS_CANON",
    summary:
      "ちゃんと戻る、っていう希望の本文TXTを、本文本体だけで参照できる作品棚。",
    status: "本文TXT反映済み",
    slots: ["canonical", "notes", "verification"],
    indexStats: {
      total: 168,
      includedTxt: 168,
      excluded: 0,
      note: "TXT 168本を本文本体として反映。README、MD、内包ZIPなし。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/hope-return/texts",
        description: "公開済みTXT本文本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/hope-return/index.json",
        description: "TXT本文の投入状態と除外理由を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/hope-return/index.txt",
        description: "本文として反映したTXTの元パス一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/hope-return/texts-index.json",
        description: "本文TXT 168本のミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/hope-return/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "ss-collection",
    title: "SS短編集",
    label: "SS_CANON",
    summary:
      "SS短編集の本文TXTを、本文本体だけで参照できる作品棚。",
    status: "本文TXT反映済み",
    slots: ["canonical", "notes", "verification"],
    indexStats: {
      total: 167,
      includedTxt: 167,
      excluded: 0,
      note: "TXT 167本を本文本体として反映。README、MD、内包ZIPなし。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/ss-collection/texts",
        description: "公開済みTXT本文本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/ss-collection/index.json",
        description: "TXT本文の投入状態と除外理由を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/ss-collection/index.txt",
        description: "本文として反映したTXTの元パス一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/ss-collection/texts-index.json",
        description: "本文TXT 167本のミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/ss-collection/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "still-here-tomorrow",
    title: "明日は、まだここにある",
    label: "SHORT_CANON",
    summary:
      "明日は、まだここにあるのF0本文TXTを、本文本体だけで参照できる作品棚。",
    status: "本文TXT反映済み",
    slots: ["canonical", "notes", "verification"],
    indexStats: {
      total: 13,
      includedTxt: 10,
      excluded: 3,
      note: "F0本文10本のみ反映。README、再構成サマリー、制作ログは本文投入から除外。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/still-here-tomorrow/texts",
        description: "公開済みTXT本文本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/still-here-tomorrow/index.json",
        description: "TXT本文の投入状態と除外理由を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/still-here-tomorrow/index.txt",
        description: "本文として反映したTXTの元パス一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/still-here-tomorrow/texts-index.json",
        description: "本文TXT 10本のミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/still-here-tomorrow/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "kz-series",
    title: "風待町シリーズ",
    aka: "寺 / 猫 / 雪 / KZ_SERIES",
    label: "KZ_BODY_ONLY",
    summary:
      "寺、猫、雪を含む風待町シリーズの本文棚。KZ_SERIESから、直下の本文裸TXTだけを抜き出して参照できるようにする。",
    status: "本文TXT反映済み",
    slots: ["canonical", "notes", "verification"],
    indexStats: {
      total: 67,
      includedTxt: 62,
      excluded: 5,
      note: "061_EP 50本、062_EPNG 2本、072_NEPNG 10本のみ反映。話レイヤー、引継ぎ文、_INDEX、MD、内包ZIPは今回除外。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/kz-series/texts",
        description: "公開済みTXT本文本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/kz-series/index.json",
        description: "TXT本文の投入状態と除外理由を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/kz-series/index.txt",
        description: "本文として反映したTXTの元パス一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/kz-series/texts-index.json",
        description: "本文TXT 62本のミラー状態と分類。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/kz-series/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "paradice",
    title: "PARA:DICE",
    aka: "パラダイス",
    label: "FOUNDATION_001_012",
    summary:
      "未来型テーマパークPARA:DICEの入口で、天羽ひよりとMONたちが『入場する』を十二話かけて描くFoundation編。公開本文はTALESの正規掲載稿へ接続する。",
    status: "TALES公開済み・Foundation全12話",
    slots: ["published", "foundation", "episodes", "notes"],
    indexStats: {
      total: 12,
      includedTxt: 0,
      excluded: 0,
      note: "EP001〜EP012はTALES掲載稿を公開先として扱う。ポータルには本文を複製せず、各話への正規リンクを保持する。",
    },
    indexLinks: [
      {
        label: "全12話を読む",
        href: "/works/paradice",
        description: "EP001〜EP012の正式タイトルとTALES掲載稿への一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/paradice/index.json",
        description: "全12話の正式タイトルとTALES掲載先を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/paradice/index.txt",
        description: "AIが軽く読める、全12話の公開先一覧。",
      },
    ],
  },
  {
    slug: "tension",
    title: "テンション値、未達",
    label: "NAROU_CANON",
    summary:
      "小説家になろう掲載稿から取得した本文棚。現時点では取得できた本文本体をUTF-8で公開し、未取得話はpendingとして明示する。",
    status: "本文TXT反映済み",
    slots: ["canonical", "published", "notes", "verification"],
    indexStats: {
      total: 31,
      includedTxt: 31,
      excluded: 0,
      note: "小説家になろう https://ncode.syosetu.com/n9825lr/ を正ソースとして取得。全31話を本文本体として反映済み。0030-0031は直HTML接続タイムアウトのためMarkdown Reader経由で取得。",
    },
    indexLinks: [
      {
        label: "本文本体_INDEX",
        href: "/works/tension/texts",
        description: "テンション値、未達の公開済みTXT本文本体へ直接到達するための一覧。",
      },
      {
        label: "作品内_INDEX JSON",
        href: "/works/tension/index.json",
        description: "なろう掲載話、投入状態、未取得話を機械向けに保持。",
      },
      {
        label: "作品内_INDEX TXT",
        href: "/works/tension/index.txt",
        description: "なろう掲載話と本文ミラー状態をタブ区切りで保持。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/tension/texts-index.json",
        description: "本文TXT 31本のミラー状態。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/tension/texts-index.txt",
        description: "AIが軽く読める、本文ミラー用のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "verification-materials",
    title: "検証素材棚",
    shelfRole: "knowledge",
    label: "VERIFICATION_MATERIALS",
    summary:
      "運用レポート、話レイヤー、比較検証、執筆エンジン検証、展開済み話パック、テンプレート、Runtime Commentary各ランタイム分を本文正本から分離して置く知識・概念・検証側の素材棚。",
    status: "Runtime Commentary 11本反映済み",
    slots: [
      "verification",
      "operation-reports",
      "layer-reports",
      "comparison-verification",
      "writing-engine-verification",
      "templates",
      "operation-mount",
      "gacha-materials",
      "portal-transfer-shelves",
      "runtime-commentary",
    ],
    indexStats: {
      total: 270,
      includedTxt: 270,
      excluded: 68,
      note: "単体TXT/MD、比較検証ZIP、話レイヤー新版ZIP、単話readyテンプレZIP、検証用(1).zip、NOVEL_OPERATION_MOUNT、短編ガチャ素材、公開棚移管セット、Runtime Commentaryから読めるTXT/MDを反映。ZIP/PDF/diff/jsonは除外記録のみ。",
    },
    indexLinks: [
      {
        label: "Runtime Commentary",
        href: "/works/verification-materials/texts#category-runtime-commentary",
        description: "総論5本と DS90 / PW90 / TS90 / NW22 / MT00 / SP00 の各ランタイム解説へ直接到達する入口。",
      },
      {
        label: "検証素材_INDEX",
        href: "/works/verification-materials/texts",
        description: "検証素材の公開済みTXT本体へ直接到達するための一覧。",
      },
      {
        label: "執筆エンジン検証 / 展開済み話パック",
        href: "/works/verification-materials/writing-engine-verification",
        description: "検証に使った話パックZIPをroot保持で展開した一段下階層。",
      },
      {
        label: "素材_INDEX JSON",
        href: "/works/verification-materials/index.json",
        description: "運用、話レイヤー、比較検証、執筆エンジン検証、テンプレートの分類と除外理由を機械向けに保持。",
      },
      {
        label: "素材_INDEX TXT",
        href: "/works/verification-materials/index.txt",
        description: "AIが軽く読める、検証素材のタブ区切り一覧。",
      },
      {
        label: "本文ミラー_INDEX JSON",
        href: "/works/verification-materials/texts-index.json",
        description: "検証素材TXT 270本の本文ミラー状態。",
      },
      {
        label: "本文ミラー_INDEX TXT",
        href: "/works/verification-materials/texts-index.txt",
        description: "検証素材TXT 270本のタブ区切り一覧。",
      },
    ],
  },
  {
    slug: "runtime-infra",
    title: "切り出しインフラ棚",
    aka: "ヌル / ナル / MT00 / SP00",
    shelfRole: "knowledge",
    label: "RUNTIME_INFRA",
    summary:
      "DS90から切り出して独立させた補助インフラの棚。ヌル / MT00はマウント移管専用、ナル / SP00は話パック切り出し専用として扱い、メインランタイムやサブランタイムとは混ぜない。",
    status: "ヌル / ナル入口あり",
    slots: [
      "mount-transfer-infra",
      "story-pack-cutout-infra",
      "runtime-boundary",
      "notes",
    ],
    subWorks: [
      {
        label: "ヌル / MT00",
        title: "マウント移管だけを実行・検査する独立インフラ",
      },
      {
        label: "ナル / SP00",
        title: "話パック切り出しと執筆渡し可否を検査する独立インフラ",
      },
    ],
    indexLinks: [
      {
        label: "ヌル / MT00 解説",
        href: "/works/verification-materials/text/0269.txt",
        description: "梱包さん / MT00 のRuntime Commentaryへ直接接続します。",
      },
      {
        label: "ナル / SP00 解説",
        href: "/works/verification-materials/text/0270.txt",
        description: "話パックさん / SP00 のRuntime Commentaryへ直接接続します。",
      },
      {
        label: "Runtime Commentary",
        href: "/works/verification-materials/texts#category-runtime-commentary",
        description: "総論と各ランタイム分の補助解説棚へ接続します。",
      },
    ],
  },
  {
    slug: "other",
    title: "その他作品・未分類棚",
    aka: "寺 / その他",
    label: "HOLDING",
    summary:
      "未分類、派生、暫定、後で昇格予定の作品を一時保管する待機棚。",
    status: "受け皿準備",
    slots: ["incoming", "canonical", "revisions", "verification", "notes"],
  },
];

export const slotLabels: Record<string, string> = {
  canonical: "正本",
  revisions: "改稿",
  verification: "検証",
  "public-cards": "公開札",
  rejected: "破棄 / 没",
  "chapter-plans": "話割り",
  "layer-checks": "レイヤー確認",
  "transfer-logs": "移管ログ",
  world: "世界軸",
  characters: "人物",
  episodes: "本文 / 話",
  notes: "メモ",
  city: "街",
  transfer: "転用",
  published: "公開稿",
  incoming: "受入口",
  "operation-reports": "運用レポート",
  "layer-reports": "話レイヤー",
  "comparison-verification": "比較検証",
  "writing-engine-verification": "執筆エンジン検証",
  templates: "テンプレート",
  "operation-mount": "統一マウント運用",
  "gacha-materials": "短編ガチャ素材",
  "portal-transfer-shelves": "公開棚移管セット",
  "mount-transfer-infra": "MT00 / 移管インフラ",
  "story-pack-cutout-infra": "SP00 / 話パック切り出し",
  "runtime-boundary": "ランタイム境界",
};
