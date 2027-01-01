export type MirrorConfig={mode:"mirror";site:string;roots:Record<string,string>;origins:Record<string,string>};
function configuration():MirrorConfig|null{
 if(typeof document==="undefined")return null;
 const el=document.getElementById("gpt-nl-portable-config");
 if(!el)return null;
 try{const c=JSON.parse(el.textContent||"");return c.mode==="mirror"&&c.roots&&c.origins?c:null;}catch{return null}
}
export function resolvePublicUrl(href:string):string{
 const c=configuration();
 if(!c||!href||href.startsWith("#")||/^(mailto:|tel:|data:|javascript:)/i.test(href))return href;
 if(Object.values(c.roots).some(root=>href===root||href.startsWith(root+"/")))return href;
 if(href.startsWith("/")&&!href.startsWith("//"))return (c.roots[c.site]||"")+href;
 try{
  const u=new URL(href,location.href);
  for(const [name,origin] of Object.entries(c.origins)){
   if(u.origin===origin)return c.roots[name]+u.pathname+u.search+u.hash;
  }
 }catch{}
 return href
}
export function portableShareUrl(href:string):string{
 if(!configuration())return href;
 return new URL(resolvePublicUrl(href),location.origin).href
}
export function originalPathname(pathname:string):string{
 const c=configuration();if(!c)return pathname;
 const root=c.roots[c.site]||"";
 return pathname.startsWith(root)?pathname.slice(root.length)||"/":pathname
}
export function adaptLinks(root:ParentNode){
 if(!configuration())return;
 const update=(a:Element)=>{const h=a.getAttribute("href");if(!h)return;const mapped=resolvePublicUrl(h);if(mapped!==h)a.setAttribute("href",mapped)};
 if(root instanceof Element&&root.matches("a[href]"))update(root);
 root.querySelectorAll("a[href]").forEach(update);
}
export function watchPortableLinks(root:Element){
 if(!configuration())return;
 adaptLinks(root);
 new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==="attributes"){adaptLinks(change.target as Element);continue}
   change.addedNodes.forEach(n=>{if(n instanceof Element)adaptLinks(n)})
  }
 }).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:["href"]})
}
