let ready=false;
const form=document.getElementById("slots-form"), result=document.getElementById("result"), list=document.getElementById("routes");
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;}
function addRow(id,row){
  const section=document.createElement("section");section.className="route";section.dataset.id=id;
  const name=document.createElement("input");name.maxLength=40;name.required=true;name.value=row.name;name.setAttribute("aria-label","表示名");name.placeholder="表示名";
  const url=document.createElement("input");url.type="url";url.value=row.url;url.setAttribute("aria-label","HTTPS URL");url.placeholder="https://...";
  const select=document.createElement("select");select.setAttribute("aria-label","キー割り当て");
  for(const k of ["","W","S","A"]){const o=document.createElement("option");o.value=k;o.textContent=k?"呼び出し "+k:"キー未割当";select.append(o);}
  select.value=row.hotkey||"";
  const actions=document.createElement("div");actions.className="actions";
  actions.append(button("↑",()=>{if(section.previousElementSibling)list.insertBefore(section,section.previousElementSibling);}),button("↓",()=>{if(section.nextElementSibling)list.insertBefore(section.nextElementSibling,section);}),button("削除",()=>section.remove()));
  section.append(name,url,select,actions);list.append(section);
}
function display(slots,close,consent,menus,image,frame){
  ready=true;list.replaceChildren();for(const [id,row] of Object.entries(slots))addRow(id,row);
  document.getElementById("close-clear").checked=close.onClear;
  document.getElementById("close-switch").checked=close.onSwitch;
  document.getElementById("transfer-consent").checked=consent;
  document.getElementById("image-consent").checked=image;
  document.getElementById("frame-enabled").checked=frame.enabled;
  document.getElementById("frame-left").value=frame.left;
  document.getElementById("frame-right").value=frame.right;
  document.getElementById("frame-width").value=frame.width;
  for(const k of Object.keys(menus))document.getElementById("menu-"+k).checked=menus[k];
}
document.getElementById("add-route").addEventListener("click",()=>addRow("r_"+crypto.randomUUID(),{name:"",url:"",hotkey:""}));
form.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!ready){result.textContent="設定未確認。初期値を表示するか読み込み直してください。";return;}
  const slots=Object.fromEntries([...list.children].map(node=>[node.dataset.id,{name:node.children[0].value,url:node.children[1].value,hotkey:node.children[2].value}]));
  const close={onClear:document.getElementById("close-clear").checked,onSwitch:document.getElementById("close-switch").checked};
  const menus=Object.fromEntries(Object.keys(AISplitConfig.MENU_DEFAULTS).map(k=>[k,document.getElementById("menu-"+k).checked]));
  try { await AISplitConfig.save(slots,close,document.getElementById("transfer-consent").checked,menus,document.getElementById("image-consent").checked,{enabled:document.getElementById("frame-enabled").checked,left:document.getElementById("frame-left").value,right:document.getElementById("frame-right").value,width:Number(document.getElementById("frame-width").value)});result.textContent="保存しました。次の操作から反映します。"; }
  catch(error){result.textContent=error.message;}
});
document.getElementById("restore").addEventListener("click",()=>{display(AISplitConfig.DEFAULTS,AISplitConfig.CLOSE_DEFAULTS,false,AISplitConfig.MENU_DEFAULTS,false,AISplitConfig.FRAME_DEFAULTS);result.textContent="初期値を表示しました。保存すると適用します。";});
document.getElementById("shortcut-page").addEventListener("click",()=>chrome.tabs.create({url:"chrome://extensions/shortcuts"}));
Promise.all([AISplitConfig.load(),AISplitConfig.loadClose(),AISplitConfig.loadConsent(),AISplitConfig.loadMenus(),AISplitConfig.loadImageConsent(),AISplitConfig.loadFrame()]).then(v=>display(...v)).catch(e=>{result.textContent="設定読み込み失敗。復元を選択するまで保存しないでください: "+e.message;});

const fullFrameOrigins=["http://*/*","https://*/*"];
const framePermission=document.getElementById("frame-permission");
async function showFramePermission(){try{framePermission.textContent=await chrome.permissions.contains({origins:fullFrameOrigins})?"全通常Webサイトの許可あり":"許可済みサイトのみ（全サイトの追加許可なし）";}catch(e){framePermission.textContent=e.message;}}
document.getElementById("frame-grant").addEventListener("click",async()=>{try{const ok=await chrome.permissions.request({origins:fullFrameOrigins});framePermission.textContent=ok?"許可しました。":"許可されませんでした。";await showFramePermission();}catch(e){framePermission.textContent=e.message;}});
document.getElementById("frame-revoke").addEventListener("click",async()=>{try{const base=chrome.runtime.getManifest().host_permissions;const p=await chrome.permissions.getAll();const extra=(p.origins||[]).filter(x=>!base.includes(x));if(extra.length)await chrome.permissions.remove({origins:extra});await showFramePermission();}catch(e){framePermission.textContent=e.message;}});
showFramePermission();

chrome.commands.getAll().then(commands=>{
 const activation=commands.find(c=>c.name==="_execute_action");
 const transfer=commands.find(c=>c.name==="transfer_reference");
 const output=document.getElementById("shortcut-status");
 output.textContent="現在の割当：操作パネル "+(activation?.shortcut||"未設定")+" ／ URL＋選択TXT "+(transfer?.shortcut||"未設定")+(activation?.shortcut==="Alt+Q"?"。旧Alt+Qが操作パネルに残っています。":"");
}).catch(()=>{document.getElementById("shortcut-status").textContent="割当状態を取得できません。ショートカット設定で確認してください。";});
