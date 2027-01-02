import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/sis-project/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/sis-project/texts") },
  title: "本文本体_INDEX | 泣かせない係のおねぇちゃん、世界を盛りすぎる",
  description: "泣かせない係のおねぇちゃん、世界を盛りすぎるの公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function SisProjectTextsPage() {
  return (
    <WorksTextIndexPage
      backHref="/works/sis-project"
      backLabel="泣かせない係のおねぇちゃん、世界を盛りすぎる"
      index={textsIndex}
    />
  );
}
