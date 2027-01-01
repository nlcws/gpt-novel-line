export const bottomUp = [
  { id: "n894d7cec5f35", title: "仕事を切り分ける", summary: "欲しい成果から入力・出力・成功条件・禁止行為を決める。", },
  { id: "n9583f4c607b1", title: "翌日も使える状態を残す", summary: "前回の会話を覚えていることと、仕事の条件を引き継げることを分ける。" },
  { id: "nd963e4346944", title: "受け渡しを確認する", summary: "渡した側の完了と、受け取る側が作業できる状態を区別する。" },
  { id: "n92ed06dfced7", title: "振り分け役の必要性を問う", summary: "選択先が一つなら、受付やRouterを増やす理由を見直す。" },
  { id: "na8a15a873988", title: "横断条件で仕事を守る", summary: "資料の状態や権限を、受け渡し途中で勝手に変えない。" },
  { id: "n9b5ef15b6daa", title: "実行計画の範囲を決める", summary: "既にある仕事の順番を扱い、計画から新しい仕事を作らない。" },
  { id: "n336351abda07", title: "全体の成功を判定する", summary: "担当ごとの完了を、依頼全体の成功と照合する。" },
  { id: "nc7ac629851fd", title: "成果物を検収する", summary: "ファイルの存在だけで、利用可能な成果物になったと判定しない。" },
  { id: "n91b831b33a29", title: "台帳に判断の経緯を残す", summary: "後から現在地・未解決点・根拠へ戻れるようにする。" },
  { id: "ndf0502c5f270", title: "不要になった仕組みを外す", summary: "必要がなくなったRouterや連鎖を維持する理由を再評価する。" },
  { id: "n3851d4882d8b", title: "名前より先に仕事を成立させる", summary: "呼び名や役割の宣言を、実際に任せられる能力と混同しない。" },
] as const;

export const noteArticle = (id: string) => `https://note.com/gpt_novel_line/n/${id}`;
