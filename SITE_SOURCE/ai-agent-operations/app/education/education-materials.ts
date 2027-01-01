import catalog from "./materials.json";
export const teaching = catalog;
export const modules = catalog.modules;
export const beginner = catalog.beginner;
export const bundles = catalog.packages;
export const expressionRuntime = catalog.expressionRuntime;
export const evidence = catalog.articles;
export const moduleNotes:Record<string,string> = {
 "03A":"一度うまくいった仕事を、別の日・別の担当でも続けられる形にする。",
 "03B":"何を任せるか、誰が決めるか、異常時はどこで止めるか。",
 "04A":"目的からコード・AI・既存ツールを選び、必要な仕組みだけ構成する。",
 "04B":"単体・統合・実地確認、失敗時の復旧、改修後の検査を区別する。",
 "05A":"設計・執筆・修正・採用・引継ぎを分ける。",
 "05B":"入力の由来、工程、公開物、変更時の再検査。",
 "05C":"資料の確度・正本と保留、情報整理・保存の分離。",
 "05D":"参照画像、生成前確認、検品、部分修正。",
 "06":"必要な職能から構造を育て、不要な構造は増やさない。",
 "07":"RuntimeとSkillの責任境界、権限と受け渡しを読む。",
 "08":"AIの技術史と、繰り返し現れる運用上の問い。原文と史実補足を区別する。"
};
