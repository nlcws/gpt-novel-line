import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/kz-series/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/kz-series/texts") },
  title: "本文本体_INDEX | 風待町シリーズ",
  description: "風待町シリーズの公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function KzSeriesTextsPage() {
  return <WorksTextIndexPage backHref="/works/kz-series" backLabel="風待町シリーズ" index={textsIndex} />;
}
