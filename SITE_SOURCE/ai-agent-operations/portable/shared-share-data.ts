import {makeSharedPageShare as original,type ShareSite} from "../app/shared-share-data";
import {portableShareUrl,originalPathname} from "./portable-config";
export type {ShareSite};
export function makeSharedPageShare(site:ShareSite,pathname:string,title="",description=""){
 const x=original(site,originalPathname(pathname),title,description);
 const url=portableShareUrl(x.url);
 if(url===x.url)return x;
 const intent=new URL(x.intent);intent.searchParams.set("url",url);
 return {...x,url,intent:intent.href,copyText:x.copyText.replace(x.url,url)}
}
