import { publicCanonical } from "../../public-canonical";
import {socialImage} from "../../social-image";
const runtimeUrl="https://runtime-public-archive.harmoniets.chatgpt.site";
const runtimes = [
  {
    code: "DS90",
    name: "Design Runtime",
    role: "Story design, structure, setting control, handoff cards, and mount-safe planning.",
    href: runtimeUrl,
  },
  {
    code: "PW90",
    name: "Writing Runtime",
    role: "Long-form prose execution from prepared design materials without collapsing the work layers.",
    href: runtimeUrl,
  },
  {
    code: "TS90",
    name: "Revision Runtime",
    role: "Correction, repair, consistency checks, and revision work after body text exists.",
    href: runtimeUrl,
  },
  {
    code: "NW22",
    name: "Pickup Runtime",
    role: "Recovery, salvage, extraction, and restoration of useful material from rough or broken states.",
    href: runtimeUrl,
  },
  {
    code: "MT00_BOOTSTRAP_EA",
    name: "Ea Bootstrap Runtime",
    role: "First GPT project setup, initial shelf construction, and first-transfer handoff before ordinary MT00 transfer work.",
    href: runtimeUrl,
  },
  {
    code: "MT00",
    name: "Mount Transfer Runtime",
    role: "Packaging, sealing, validation, and transfer handoff for long chat operations.",
    href: "/works/runtime-infra",
  },
  {
    code: "SP00",
    name: "Story Pack Runtime",
    role: "Story pack preparation, per-episode cards, and handoff readiness for writing.",
    href: "/works/runtime-infra",
  },
];
export const metadata={title:"GPT Novel Line | English fiction workflow guide",description:"An English guide to GPT Novel Line's role-separated fiction workflow and the current runtime distribution.",alternates:{canonical: publicCanonical("gpt-novel-line-portal", "/en/runtime") ,languages:{en:publicCanonical("gpt-novel-line-portal", "/en/runtime"),ja:publicCanonical("gpt-novel-line-portal", "/how-it-works"),"x-default":publicCanonical("gpt-novel-line-portal", "/en/runtime")}},openGraph:{images:[socialImage],title:"GPT Novel Line | English fiction workflow guide",description:"Story design, prose drafting, revision and handoff. Read the canonical runtime archive before use.",url:"/en/runtime",type:"website"}};
export default function EnglishRuntimePage(){return <main className="portal-main" lang="en">
 <header className="page-hero page-shell"><p className="section-kicker">ENGLISH GUIDE</p><h1>GPT Novel Line</h1><p>A role-separated AI workflow for human-led long-form fiction. Story design, drafting, revision and transfer are distinct tasks. The human author retains creative and publication decisions.</p></header>
 <section className="page-section page-shell split-section"><div><h2>Current distribution</h2></div><div className="reading-copy"><p>The current selected distribution is the 0000 stable release dated 2026-12-30. The 400 and 300 layers are preserved historical sets. The selection does not change internal CANDIDATE, beta or HOLD labels. The verified 400-layer fiction Quick Start is not an installation recipe for 0000.</p><p>Read the source files, manifest and read order before using a runtime. This page is an English guide, not the canonical runtime source.</p><div className="inline-links"><a href={runtimeUrl+"/#current-downloads"}>Runtime Public Archive</a><a href={runtimeUrl+"/stable-release-20261230.json"}>Selected ZIPs and SHA-256</a></div></div></section>
 <section className="page-section page-shell"><div className="section-intro"><h2>Runtime roles</h2></div><div className="role-table">{runtimes.map(r=><article key={r.code}><p>{r.code}</p><h3>{r.name}</h3><span>{r.role}</span></article>)}</div><p>Keep the roles, runtime source, commentary, drafts and verification materials separate. Do not treat guidance as proof of successful execution.</p></section>
 <section className="page-section page-shell"><h2>Further reading</h2><div className="inline-links"><a href="/how-it-works">Japanese workflow guide</a><a href="/start">Fiction Quick Start</a><a href="/works/verification-materials/texts#category-runtime-commentary">Supplementary commentary</a><a href="https://ai-agent-operations.harmoniets.chatgpt.site/public-release-policy">Shared release policy</a></div></section>
 </main>}
