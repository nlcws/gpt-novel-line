import {notFound,permanentRedirect} from "next/navigation";
import {getConceptPage,conceptPages,type ConceptSlug} from "../data";
export function generateStaticParams(){return conceptPages.map(x=>({slug:x.slug}))}
export default async function Moved({params}:{params:Promise<{slug:ConceptSlug}>}){const {slug}=await params;const page=getConceptPage(slug);if(!page)notFound();permanentRedirect("/how-it-works#concept-"+page.slug)}
