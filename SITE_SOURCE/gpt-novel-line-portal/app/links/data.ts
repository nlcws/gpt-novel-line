export type LinkItem = {
  label: string;
  title: string;
  href: string;
  description: string;
  status: string;
  source: string;
};

export type LinkGroup = {
  id: string;
  label: string;
  title: string;
  description: string;
  items: LinkItem[];
};

export const portalUrl = "https://gpt-novel-line-portal.harmoniets.chatgpt.site";
export const operationsUrl = "https://ai-agent-operations.harmoniets.chatgpt.site";
export const runtimeUrl = "https://runtime-public-archive.harmoniets.chatgpt.site";

export const setupDownloads = [
  {
    label: "021_G_v000",
    title: "設計情報の空棚",
    href: `${runtimeUrl}/runtime-archive/downloads/021_G_v000.zip`,
    description: "新しいGPT Projectで、設計骨や作品固有の意味情報を受ける空棚。Project全体の起動・制御は000_Cが担当する。",
    status: "PROJECT_SETUP_SHELF",
    source: "runtime public shelf",
  },
  {
    label: "022_B_v000",
    title: "固定骨の空棚",
    href: `${runtimeUrl}/runtime-archive/downloads/022_B_v000.zip`,
    description: "固定骨、境界条件、禁止線を受ける初期配置用の空棚。",
    status: "PROJECT_SETUP_SHELF",
    source: "runtime public shelf",
  },
  {
    label: "024_V_v000",
    title: "可変運用の空棚",
    href: `${runtimeUrl}/runtime-archive/downloads/024_V_v000.zip`,
    description: "現在作業、サイト導線、可変ログを受ける初期配置用の空棚。",
    status: "PROJECT_SETUP_SHELF",
    source: "runtime public shelf",
  },
  {
    label: "028_H_v000",
    title: "保留判断の空棚",
    href: `${runtimeUrl}/runtime-archive/downloads/028_H_v000.zip`,
    description: "却下済み、保留、判定待ちを正本へ混ぜないための初期配置用の空棚。",
    status: "PROJECT_SETUP_SHELF",
    source: "runtime public shelf",
  },
];

export const runtimeLayerRoutes = [
  { label: "0000_LAYER_CURRENT", title: "0000 年末安定版", href: runtimeUrl+"/#current-downloads", description: "2026-12-30指定の17 ZIPに2027-01-01 TS90 v002.13を追加した18 ZIP。内部の候補・HOLDは原本のまま。", status:"current selected release", source:"2026-12-30 stable release" },
  {
    label: "400_LAYER_PRESERVED",
    title: "400番台 保存ランタイム",
    href: runtimeUrl + "/?layer=400#reader",
    description:
      "ランタイム置き場 v19 当時の初期表示層（現在は保存層）。既存300番台をコピーしたうえで、更新済みDS90 / PW90 / TS90 / NW22 と初期配置マウント束を収録する。",
    status: "preserved layer",
    source: "runtime public shelf v19",
  },
  {
    label: "300_LAYER_PRESERVED",
    title: "300番台 保存ランタイム",
    href: runtimeUrl + "/?layer=300#reader",
    description:
      "v18までの既存ランタイム置き場を保存層として保持。旧導線、比較、過去版確認のために読む。",
    status: "preserved layer",
    source: "runtime public shelf v19",
  },
];

export const externalPublicLinks: LinkItem[] = [
      {
        label: "GITHUB",
        title: "GitHub",
        href: "https://github.com/nlcws",
        description: "GPT小説執筆ライン関連の公開リポジトリ入口としてユーザー指定されたGitHub導線。",
        status: "user specified",
        source: "user provided URL",
      },
      {
        label: "AIPEN",
        title: "あいぺん",
        href: "https://aipen.jp/user/6a3285551593c1dd760965e5",
        description: "GPT小説執筆ラインの作品一覧。ページ内にDropbox公開棚導線も掲載されている。",
        status: "web verified",
        source: "web open",
      },
      {
        label: "NAROU",
        title: "小説家になろう",
        href: "https://mypage.syosetu.com/316090/",
        description: "科上悠羽の小説家になろうマイページ。作品一覧と活動報告の公開先。",
        status: "web verified",
        source: "web open",
      },
      {
        label: "DROPBOX_FROM_AIPEN",
        title: "Dropbox公開棚",
        href: "https://www.dropbox.com/scl/fo/52rsl61j7s3cnuuqfkp2b/AL9infY9WOd_7ltsPOFrEj8?rlkey=p461605ilq3bmof7qx7t79pt3&st=enel3bqu&dl=0",
        description: "あいぺん掲載文中で確認できたDropbox公開棚導線。",
        status: "listed on verified AIPEN page",
        source: "web open",
      },
];
