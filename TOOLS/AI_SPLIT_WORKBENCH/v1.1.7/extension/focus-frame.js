// Native split state, not DOM focus, is the authority for the active side.
const FRAME_MARK_KEY="aswFocusMarkedTabV1";
const FRAME_RESET_KEY="aswFocusFrameResetV1";
let framePending=false;
function frameOrigin(url){
  const u=parseWebUrl(url);
  return u?u.protocol+"//"+u.hostname+"/*":null;
}
// Isolated world, top frame only. This function reads no page content.
function drawFocusFrame(expectedUrl,style) {
  const stateKey="__aswFocusFrameStateV1";
  let state=globalThis[stateKey];
  if(!state){
    state={element:null};
    state.clear=()=>{if(state.element){state.element.remove();state.element=null;}};
    globalThis[stateKey]=state;
    // If a permission is revoked, explicit reset is received even if reinjection
    // is no longer available. A navigation also discards the document's overlay.
    chrome.storage.onChanged.addListener((changes,area)=>{
      if(area==="local"&&(changes.aiSplitWorkbenchFocusFrameV1||changes.aswFocusFrameResetV1))state.clear();
    });
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")state.clear();});
    window.addEventListener("pagehide",state.clear);
  }
  state.clear();
  if(!style)return {drawn:false};
  if(location.href!==expectedUrl||!/^#[0-9a-f]{6}$/i.test(style.color)||!Number.isInteger(style.width)||style.width<2||style.width>12||!document.documentElement)return {drawn:false};
  const overlay=document.createElement("div");
  overlay.setAttribute("aria-hidden","true");
  const styles={position:"fixed",inset:"0",margin:"0",padding:"0",width:"auto",height:"auto","max-width":"none","max-height":"none","box-sizing":"border-box",border:style.width+"px solid "+style.color,"border-radius":"0",background:"transparent","pointer-events":"none","z-index":"2147483647",display:"block",opacity:"1",visibility:"visible",transform:"none",filter:"none",transition:"none","box-shadow":"none"};
  for(const [key,value] of Object.entries(styles))overlay.style.setProperty(key,value,"important");
  document.documentElement.appendChild(overlay);
  state.element=overlay;
  return {drawn:overlay.isConnected};
}
async function clearMarkedFrame(id){
  if(!Number.isInteger(id))return;
  try{await chrome.scripting.executeScript({target:{tabId:id},args:[null,null],func:drawFocusFrame});}catch{}
}
function focusPair(active,tabs){
  if(!active||splitId(active)===null||!active.active)return null;
  const pair=tabs.filter(t=>t.windowId===active.windowId&&splitId(t)===splitId(active)).sort((a,b)=>a.index-b.index);
  if(pair.length!==2||!pairedRight(pair[0],pair[1])||!pair.some(t=>sameTabState(t,active)))return null;
  return {left:pair[0],right:pair[1],role:pair[0].id===active.id?"left":"right"};
}
async function refreshActiveFrame(){
  let old,marked=null;
  try{old=(await chrome.storage.session.get(FRAME_MARK_KEY))[FRAME_MARK_KEY];}catch{}
  try{
    const setting=await AISplitConfig.loadFrame();
    if(!setting.enabled){await clearMarkedFrame(old);return;}
    const win=await chrome.windows.getLastFocused({windowTypes:["normal"]});
    if(!win?.focused||win.type!=="normal"){await clearMarkedFrame(old);return;}
    const tabs=await chrome.tabs.query({windowId:win.id}),active=tabs.filter(t=>t.active);
    const tab=active.length===1?active[0]:null,pair=focusPair(tab,tabs);
    if(!pair||!frameOrigin(tab.url)){await clearMarkedFrame(old);return;}
    if(old!==tab.id)await clearMarkedFrame(old);
    const allowed=await chrome.permissions.contains({origins:[frameOrigin(tab.url)]});
    if(!allowed){if(old===tab.id)await clearMarkedFrame(old);return;}
    const latest=await chrome.tabs.query({windowId:win.id}),current=latest.find(t=>t.id===tab.id);
    const currentPair=focusPair(current,latest);
    if(!sameTabState(current,tab)||!currentPair||currentPair.role!==pair.role){await clearMarkedFrame(old);return;}
    const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},args:[tab.url,{color:setting[pair.role],width:setting.width}],func:drawFocusFrame});
    if(result?.result?.drawn){
      const after=await chrome.tabs.query({windowId:win.id}),now=after.find(t=>t.id===tab.id),p=focusPair(now,after),currentWin=await chrome.windows.get(win.id);
      if(!currentWin?.focused||!sameTabState(now,tab)||!p||p.role!==pair.role){await clearMarkedFrame(tab.id);return;}
      marked=tab.id;
    }
  }catch(e){await clearMarkedFrame(old);console.warn("ASW focus frame:",e);}
  finally{try{await chrome.storage.session.set({[FRAME_MARK_KEY]:marked});}catch{}}
}
function scheduleFrameRefresh(){
  if(framePending)return;
  framePending=true;
  return enqueue(async()=>{framePending=false;await refreshActiveFrame();});
}
chrome.tabs.onActivated.addListener(scheduleFrameRefresh);
chrome.tabs.onUpdated.addListener((id,change,tab)=>{
  if((tab.active||splitId(tab)!==null||Object.hasOwn(change,"splitViewId"))&&
     (Object.hasOwn(change,"splitViewId")||Object.hasOwn(change,"url")||change.status==="complete"))scheduleFrameRefresh();
});
chrome.tabs.onMoved.addListener(scheduleFrameRefresh);
chrome.tabs.onRemoved.addListener(scheduleFrameRefresh);
chrome.tabs.onAttached.addListener(scheduleFrameRefresh);
chrome.tabs.onDetached.addListener(scheduleFrameRefresh);
chrome.windows.onFocusChanged.addListener(scheduleFrameRefresh);
chrome.runtime.onInstalled.addListener(scheduleFrameRefresh);
chrome.runtime.onStartup.addListener(scheduleFrameRefresh);
chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes[AISplitConfig.FRAME_KEY])scheduleFrameRefresh();});
chrome.permissions.onAdded.addListener(scheduleFrameRefresh);
chrome.permissions.onRemoved.addListener(()=>enqueue(async()=>{
  await chrome.storage.local.set({[FRAME_RESET_KEY]:Date.now()});
  await refreshActiveFrame();
}));
