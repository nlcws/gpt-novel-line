"use client";
import { usePathname } from "next/navigation";

const lanes = [
  { id:"ops", label:"総合玄関", href:"https://ai-agent-operations.harmoniets.chatgpt.site/", accent:"#14656a", icon:"M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v5H3z M14 15h7v5h-7z" },
  { id:"novel", label:"小説制作", href:"https://gpt-novel-line-portal.harmoniets.chatgpt.site/", accent:"#884d47", icon:"M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z M12 6v14" },
  { id:"image", label:"画像制作", href:"https://ai-image-runtime.harmoniets.chatgpt.site/", accent:"#97563d", icon:"M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h.01" },
  { id:"librarian", label:"業務整理", href:"https://business-librarian-runtime.harmoniets.chatgpt.site/", accent:"#49674a", icon:"M3 6h7l2 3h9v11H3z M3 6V4h7l2 2h7v3" },
  { id:"archive", label:"Runtime公開棚", href:"https://runtime-public-archive.harmoniets.chatgpt.site/", accent:"#2859a3", icon:"M3 4h18v5H3z M5 9v11h14V9 M9 13h6" },
  { id:"education", label:"教育", href:"https://ai-agent-operations.harmoniets.chatgpt.site/education", accent:"#44733c", icon:"M12 21v-9 M12 15C3 15 3 7 3 5c6 0 9 3 9 10z M12 12c0-6 3-9 9-9 0 6-3 9-9 9z" },
] as const;

type Site = "ops" | "novel" | "image" | "librarian" | "archive";

export default function NetworkNav({ site }: {site:Site}) {
  const pathname = usePathname() || "/";
  const current = site==="ops" && (pathname==="/education" || pathname.startsWith("/education/")) ? "education" : site;
  return <nav className="network-bar" aria-label="関連サイト・教育の切り替え">
    <div className="network-bar-inner">
      <div className="network-lanes">
        {lanes.map(lane => {
          const active=lane.id===current;
          const local=lane.id===site || (site==="ops" && lane.id==="education");
          const href=local ? (lane.id==="education"?"/education":"/") : lane.href;
          const currentPage=active && pathname===(lane.id==="education"?"/education":"/");
          return <a key={lane.id} className={active?"network-lane network-active":"network-lane"} href={href} aria-current={active?(currentPage?"page":"location"):undefined} style={{"--network-accent":lane.accent} as React.CSSProperties}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={lane.icon}/></svg><span>{lane.label}</span></a>
        })}
      </div>
      <div className="network-utilities"><a className="network-ai" href="/llms.txt" aria-label="AI向け索引（機械可読）">AI向け索引</a><a className="network-contact" href={site==="ops"?"/contact":"https://ai-agent-operations.harmoniets.chatgpt.site/contact"}>お問い合わせ</a></div>
    </div>
  </nav>
}
