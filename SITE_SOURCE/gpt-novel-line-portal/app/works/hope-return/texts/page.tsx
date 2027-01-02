import { publicCanonical } from "../../../public-canonical";
import textsIndex from "../../index-data/hope-return/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/hope-return/texts") },
  title: "本文本体_INDEX | ちゃんと戻る、っていう希望",
  description: "ちゃんと戻る、っていう希望の公開済みTXT本文本体へ直接到達するための一覧。",
};

export default function HopeReturnTextsPage() {
  return <WorksTextIndexPage backHref="/works/hope-return" backLabel="ちゃんと戻る、っていう希望" index={textsIndex} />;
}
