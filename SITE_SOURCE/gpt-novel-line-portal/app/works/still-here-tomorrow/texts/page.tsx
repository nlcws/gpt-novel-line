import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/still-here-tomorrow/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/still-here-tomorrow/texts") },
  title: "本文本体_INDEX | 明日は、まだここにある",
  description: "明日は、まだここにあるの公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function StillHereTomorrowTextsPage() {
  return <WorksTextIndexPage backHref="/works/still-here-tomorrow" backLabel="明日は、まだここにある" index={textsIndex} />;
}
