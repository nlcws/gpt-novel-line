import React from "react";
import {createRoot} from "react-dom/client";
import Home from "../app/page";
import {watchPortableLinks} from "./portable-config";
function start(){
 const c=document.getElementById("gpt-nl-portable-config");if(!c)return;
 const config=JSON.parse(c.textContent||"{}");if(config.mode!=="mirror"||config.site!=="archive")return;
 const old=document.querySelector("main.appShell");if(!old)return;
 const host=document.createElement("div");host.style.display="contents";host.dataset.portableArchiveMount="true";old.replaceWith(host);
 watchPortableLinks(host);createRoot(host).render(<Home/>);
 document.documentElement.dataset.portableArchive="ready";
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
