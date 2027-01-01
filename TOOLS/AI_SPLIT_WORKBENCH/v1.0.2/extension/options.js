const keys=["W","S","A"];
const form=document.getElementById("slots-form");
const result=document.getElementById("result");
function display(slots) {
  for(const key of keys) {
    document.getElementById(key+"-name").value=slots[key].name;
    document.getElementById(key+"-url").value=slots[key].url;
  }
}
function displayClose(close) {
  document.getElementById("close-clear").checked=close.onClear;
  document.getElementById("close-switch").checked=close.onSwitch;
}
function closeFormData() {
  return {onClear:document.getElementById("close-clear").checked,onSwitch:document.getElementById("close-switch").checked};
}
function formData() {
  return Object.fromEntries(keys.map(key=>[key,{
    name:document.getElementById(key+"-name").value,
    url:document.getElementById(key+"-url").value
  }]));
}
form.addEventListener("submit",async event=>{
  event.preventDefault();
  try { display(await AISplitConfig.save(formData(),closeFormData(),document.getElementById('transfer-consent').checked)); result.textContent="保存しました。次の呼び出しから反映します。"; }
  catch(error) { result.textContent=error.message; }
});
document.getElementById("restore").addEventListener("click",()=>{
  display(AISplitConfig.DEFAULTS);displayClose(AISplitConfig.CLOSE_DEFAULTS);document.getElementById("transfer-consent").checked=false;result.textContent="初期値を表示しました。保存すると適用します。";
});
document.getElementById("shortcut-page").addEventListener("click",()=>{
  chrome.tabs.create({url:"chrome://extensions/shortcuts"});
});
Promise.all([AISplitConfig.load(),AISplitConfig.loadClose(),AISplitConfig.loadConsent()]).then(([slots,close,consent])=>{display(slots);displayClose(close);document.getElementById("transfer-consent").checked=consent;}).catch(error=>{
  display(AISplitConfig.DEFAULTS);displayClose(AISplitConfig.CLOSE_DEFAULTS);document.getElementById("transfer-consent").checked=false;
  result.textContent="保存済み設定を読めませんでした。内容を確認して保存し直してください: "+error.message;
});
