import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/ss-collection/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/ss-collection/texts") },
  title: "本文本体_INDEX | SS短編集",
  description: "SS短編集の公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function SsCollectionTextsPage() {
  return <WorksTextIndexPage backHref="/works/ss-collection" backLabel="SS短編集" index={textsIndex} />;
}
