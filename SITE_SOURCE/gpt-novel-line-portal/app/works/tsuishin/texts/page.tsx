import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/tsuishin/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/tsuishin/texts") },
  title: "本文本体_INDEX | 追伸は必ず。",
  description: "追伸は必ず。の公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function TsuishinTextsPage() {
  return <WorksTextIndexPage backHref="/works/tsuishin" backLabel="追伸は必ず。" index={textsIndex} />;
}
