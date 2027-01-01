/** Conceptual illustration only; not a diagram of an implemented execution engine. */
export function WorkflowMap(){
 return <aside className="ops-workflow-map" aria-label="仕事の運用を組み立てるイメージ">
  <div className="ops-map-heading"><span className="ops-map-dot" aria-hidden="true"/><strong>仕事の環境を組み立てる</strong><span>概念図</span></div>
  <div className="ops-map-payload">
   <div className="ops-map-paper"><span className="ops-map-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M9 3h11l6 6v20H7V3z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/><path d="M20 3v7h6M11 15h11M11 20h11M11 25h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></span><div><strong>仕事の条件</strong><small>目的・正本・任せる範囲</small></div></div>
   <div className="ops-map-connector"><span>必要な条件を渡す</span></div>
   <div className="ops-map-model"><span className="ops-map-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M4 6q0-3 3-3h18q3 0 3 3v15q0 3-3 3H13l-6 5v-5q-3 0-3-3z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/><path d="M10 13h.1m6 0h.1m6 0h.1" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg></span><div><strong>チャットAI</strong><small>判断・生成・実行</small></div><span className="ops-map-state">役割と工程</span></div>
   <div className="ops-map-connector"><span>条件と結果を照合</span></div>
   <div className="ops-map-results"><div><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12l5 5L20 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg><strong>成果・引継ぎ</strong><small>次の仕事へ</small></div><div><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="5" width="3" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="3" height="14" rx="1" fill="currentColor"/></svg><strong>不足・矛盾</strong><small>一度確認する</small></div></div>
  </div>
  <p>必要な運用層を外から重ねる考え方。強制実行や動作保証を示すものではありません。</p>
 </aside>
}
export function RouteIcon({kind}:{kind:string}){
 const icons:Record<string,React.ReactNode>={
 education:<><path d="M3 6q7-3 13 2v20q-6-5-13-2zM29 6q-7-3-13 2v20q6-5 13-2z"/><path d="M7 11h4M7 16h4M21 11h4M21 16h4"/></>,
 novel:<><path d="M7 3h18v26H7zM11 8h10M11 13h10M11 18h6"/><path d="m19 25 3-6 6-5 3 3-5 6z"/></>,
 image:<><rect x="3" y="5" width="26" height="22" rx="3"/><circle cx="10" cy="12" r="3"/><path d="m5 24 9-9 4 5 4-4 6 7"/></>,
 librarian:<><rect x="5" y="6" width="22" height="23" rx="3"/><path d="M11 6V3h10v3M10 18l3 3 5-7M20 12h3M20 18h3M10 11h6"/></>,
 archive:<><rect x="3" y="4" width="26" height="9" rx="2"/><rect x="3" y="18" width="26" height="10" rx="2"/><path d="M13 8h6M13 22h6M7 8h.1M7 22h.1"/></>,
 verify:<><path d="M13 3h8M15 3v9L5 26q-1 3 3 3h18q4 0 2-3L18 12V3M12 20h9"/><path d="m14 25 2 2 4-4"/></>
 };
 return <span className={"ops-route-icon "+kind} aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">{icons[kind]}</svg></span>
}
