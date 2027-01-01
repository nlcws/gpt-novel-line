const id=location.hash.slice(1),result=document.getElementById("result"),img=document.getElementById("image");
let data=null;
async function request(action){const r=await chrome.runtime.sendMessage({asw:"preview",id,action});if(!r||r.error)throw Error(r?.error||"プレビューを確認できません。");return r;}
function clearData(message){data=null;img.removeAttribute("src");document.getElementById("text").value="";for(const key of ["copy-image","save-image","copy-text","insert-text"])document.getElementById(key).disabled=true;result.textContent=message;}
async function checked(){if(!data||Date.now()>data.expires)throw Error("プレビューの有効期限が切れました。");await request("read");}
async function run(fn){try{await checked();await fn();}catch(e){result.textContent=e.message;}}
document.getElementById("insert-text").onclick=()=>run(async()=>{
 document.getElementById("insert-text").disabled=true;const r=await request("text");
 result.textContent=r.state==="inserted"?"テキストを追記しました。":r.state==="unavailable"?"自動追記非対応。手動コピーしてください。":"追記結果を確認できません。右側を確認してください。";
});
document.getElementById("copy-image").onclick=()=>run(async()=>{
  const button=document.getElementById("copy-image");
  button.disabled=true;
  try {
    const blob=await (await fetch(data.image)).blob();
    await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);
    result.textContent="画像をコピーしました。右側へ戻ります。";
    try {
      const r=await request("focus");
      if(r.ok!==true)throw Error("右側の状態を確認できません。");
      result.textContent="画像コピー済み。右側の入力欄でCtrl+Vしてください。";
    } catch(e) {
      result.textContent="画像はコピー済みですが右側への復帰を確認できません。手動で戻ってCtrl+Vしてください。 "+e.message;
    }
  } finally {
    if(data&&Date.now()<=data.expires)button.disabled=false;
  }
});
document.getElementById("save-image").onclick=()=>run(async()=>{
  const a=document.createElement("a");a.href=data.image;a.download="TMP_ASW_SCREENSHOT.png";a.click();result.textContent="PNGの保存を開始しました。";
});
document.getElementById("copy-text").onclick=()=>run(async()=>{await navigator.clipboard.writeText(data.text);result.textContent="テキストをコピーしました。";});
document.getElementById("close").onclick=async()=>{try{await request("close");}catch{}clearData("終了しました。");window.close();};
request("read").then(r=>{
 data=r;img.src=r.image;
 if(r.text){document.getElementById("text-part").hidden=false;document.getElementById("text").value=r.text;document.getElementById("copy-text").disabled=false;document.getElementById("insert-text").disabled=false;}
 for(const key of ["copy-image","save-image"])document.getElementById(key).disabled=false;
 setTimeout(()=>clearData("期限切れです。再度撮影してください。"),Math.max(0,r.expires-Date.now()));
}).catch(e=>clearData(e.message));

chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&(changes.aiSplitWorkbenchScreenshotConsentV2||changes.aiSplitWorkbenchTransferConsentV1))clearData("転送許可が変更されたためプレビューを終了しました。");});
