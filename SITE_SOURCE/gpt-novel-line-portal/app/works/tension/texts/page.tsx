import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/tension/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/tension/texts") },
  title: "本文本体_INDEX | テンション値、未達",
  description: "テンション値、未達の公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function TensionTextsPage() {
  return <WorksTextIndexPage backHref="/works/tension" backLabel="テンション値、未達" index={textsIndex} />;
}
