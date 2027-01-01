import React from "react";
import {createRoot} from "react-dom/client";
import SharedPageShare from "../app/shared-page-share";
import CopyPrompt from "../app/education/copy-prompt";
import ArticleSearch from "../app/education/library/search";
import {evidence,modules} from "../app/education/education-materials";
import {watchPortableLinks} from "./portable-config";
import type {ShareSite} from "../app/shared-share-data";
function mount(old:Element,element:React.ReactNode){
 const host=document.createElement("div");host.style.display="contents";host.dataset.portableMount="true";old.replaceWith(host);watchPortableLinks(host);createRoot(host).render(element)
}
function start(){
 const c=document.getElementById("gpt-nl-portable-config");if(!c)return;
 const config=JSON.parse(c.textContent||"{}");if(config.mode!=="mirror")return;
 const site=(document.body.dataset.site||config.site) as ShareSite;
 // Search owns all nested copy controls, so mount it first and only once.
 const search=document.querySelector(".edu-search-block");
 if(search&&site==="ops")mount(search,<ArticleSearch articles={evidence} modules={modules.map(m=>({id:m.id,title:m.title}))}/>);
 if(site==="ops")for(const node of document.querySelectorAll("[data-portable-copy]")){
  if(node.closest("[data-portable-mount]"))continue;
  try{const props=JSON.parse(node.getAttribute("data-portable-copy")||"");mount(node,<CopyPrompt {...props}/>)}catch{node.setAttribute("data-portable-error","invalid-copy-props")}
 }
 for(const el of document.querySelectorAll(".shared-page-share"))mount(el,<SharedPageShare site={site}/>);
 document.addEventListener("click",event=>{
  const target=event.target;if(target instanceof Element){const a=target.closest(".shared-mobile-menu a");const d=a?.closest("details");if(d instanceof HTMLDetailsElement)d.open=false}
 });
 document.documentElement.dataset.portableCommon="ready";
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
