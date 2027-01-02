import { publicCanonical } from "../../../public-canonical";
import index from "../../index-data/verification-materials/texts-index.json";
import { WorksTextIndexPage } from "../../texts-page";

export const metadata = {
  alternates: { canonical: publicCanonical("gpt-novel-line-portal", "/works/verification-materials/texts") },
  title: "検証素材_INDEX | GPT小説執筆ライン ポータル",
  description:
    "運用レポート、話レイヤー、比較検証、テンプレートを本文正本から分離して置く検証素材一覧。",
};

export default function VerificationMaterialsTextsPage() {
  return (
    <WorksTextIndexPage
      backHref="/works/verification-materials"
      backLabel="検証素材棚"
      index={index}
    />
  );
}
