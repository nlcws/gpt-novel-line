import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/judgement-series/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/judgement-series/texts") },
  title: "本文本体_INDEX | 判断シリーズ",
  description: "判断シリーズの公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function JudgementTextsPage() {
  return <WorksTextIndexPage backHref="/works/judgement-series" backLabel="判断シリーズ" index={textsIndex} />;
}
