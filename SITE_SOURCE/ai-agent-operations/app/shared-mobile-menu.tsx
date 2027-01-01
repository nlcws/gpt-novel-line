"use client";
import {useRef} from "react";
export default function SharedMobileMenu({links}:{links:readonly (readonly [string,string])[]}){
 const ref=useRef<HTMLDetailsElement>(null);
 return <details ref={ref} className="shared-mobile-menu"><summary>メニュー</summary><nav aria-label="スマートフォン用サイト内ナビゲーション">{links.map(([label,href])=><a key={href} href={href} onClick={()=>{if(ref.current)ref.current.open=false}}>{label}</a>)}</nav></details>
}
