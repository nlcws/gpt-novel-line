const list=document.getElementById("routes"),result=document.getElementById("result");
async function perform(action,slot){
  const buttons=[...document.querySelectorAll("button")],previous=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);
  try {const r=await chrome.runtime.sendMessage({asw:"control",action,slot});result.textContent=r?.message??"操作結果を確認できません。";}
  catch(e){result.textContent="操作できませんでした。"+e.message;}
  finally{buttons.forEach((b,i)=>b.disabled=previous[i]);}
}
document.getElementById("settings").onclick=()=>chrome.runtime.openOptionsPage();
document.getElementById("clear").onclick=()=>perform("clear");
AISplitConfig.load().then(slots=>{for(const [id,row] of Object.entries(slots)){if(!row.url)continue;const b=document.createElement("button");b.textContent=row.name+(row.hotkey?"  ["+row.hotkey+"]":"");b.onclick=()=>perform("open",id);list.append(b);}if(!list.childElementCount)result.textContent="設定で呼び出し先を登録してください。";}).catch(e=>result.textContent=e.message);

chrome.tabs.query({active:true,currentWindow:true}).then(async ([t])=>{if(t?.id!==undefined){const title=await chrome.action.getTitle({tabId:t.id});if(title.startsWith("AI Split Workbench — "))result.textContent=title.slice("AI Split Workbench — ".length);}}).catch(()=>{});

const frameState=document.getElementById("frame-state"),frameAllow=document.getElementById("frame-allow");
let frameOrigin=null;
(async()=>{
 try{
  const f=await AISplitConfig.loadFrame(),[t]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!f.enabled){frameState.textContent="色枠：OFF";return;}
  if(!t||!Number.isInteger(t.splitViewId)||t.splitViewId<0){frameState.textContent="色枠：分割中に表示";return;}
  const pair=(await chrome.tabs.query({windowId:t.windowId})).filter(x=>x.splitViewId===t.splitViewId).sort((a,b)=>a.index-b.index);
  if(pair.length!==2||!pair.some(x=>x.id===t.id)||pair[1].index!==pair[0].index+1){frameState.textContent="色枠：分割状態を確認できません";return;}
  const role=t.id===pair[0].id?"左":"右";
  const u=new URL(t.url);
  if(!["http:","https:"].includes(u.protocol)){frameState.textContent="現在：" +role+"（枠表示対象外）";return;}
  frameOrigin=u.protocol+"//"+u.hostname+"/*";
  const permitted=await chrome.permissions.contains({origins:[frameOrigin]});
  frameState.textContent="現在："+role+"（"+(permitted?"枠表示許可あり":"サイト許可なし")+"）";
  frameAllow.hidden=permitted;
 }catch(e){frameState.textContent="色枠：状態を確認できません";}
})();
frameAllow.onclick=async()=>{if(!frameOrigin)return;try{const ok=await chrome.permissions.request({origins:[frameOrigin]});frameAllow.hidden=ok;frameState.textContent=ok?"このサイトの枠表示を許可しました。":"許可されませんでした。";}catch(e){frameState.textContent=e.message;}};
