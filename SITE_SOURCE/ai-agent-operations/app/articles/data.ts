import content from "./content.json";

export type ArticleNode = string | { tag: string; children: ArticleNode[]; href?: string; src?: string; alt?: string; colSpan?: number; rowSpan?: number };
export const articles = content;
export const articleOrigin = "https://ai-agent-operations.harmoniets.chatgpt.site";
export const articleGroups = [
  {
    "id": "basics",
    "title": "入り口と学習",
    "description": "AIの導入、道具としての使い方、運用の基礎、反復教材から読む。"
  },
  {
    "id": "practice",
    "title": "運用と継続状態",
    "description": "現在地、実物確認、監督、ファイルの寿命を、実際の運用から考える。"
  },
  {
    "id": "boundaries",
    "title": "Skill・Runtime・Patchの境界",
    "description": "配布・導入・マウントの区別と、本体へ差分を追加する設計。"
  },
  {
    "id": "implementations",
    "title": "小説・画像・業務への実装",
    "description": "用途別の実装記録と導入案内。記事の対象版と現行の配布・手順を区別する。"
  },
  {
    "id": "series-main",
    "title": "AI実装階層シリーズ｜本線5本",
    "description": "仕事の置き場所から、権限、実行、移行、観測まで順に読む。"
  },
  {
    "id": "series-side",
    "title": "AI実装階層シリーズ｜外伝4本",
    "description": "Agentの数、自由度、製品移行の権限、タスクの測定を掘り下げる。"
  }
];
