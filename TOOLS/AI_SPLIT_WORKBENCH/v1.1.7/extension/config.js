// Local only. Old three-slot configuration is migrated on save, never discarded.
globalThis.AISplitConfig = (() => {
  const KEY = "aiSplitWorkbenchSlotsV2", OLD_KEY = "aiSplitWorkbenchSlotsV1";
  const CLOSE_KEY = "aiSplitWorkbenchCloseV1", CONSENT_KEY = "aiSplitWorkbenchTransferConsentV1";
  const IMAGE_KEY = "aiSplitWorkbenchScreenshotConsentV2", MENU_KEY = "aiSplitWorkbenchMenusV2";
  const FRAME_KEY = "aiSplitWorkbenchFocusFrameV1";
  const FRAME_DEFAULTS = {enabled:true,left:"#2563eb",right:"#10b981",width:4};
  const CLOSE_DEFAULTS = {onClear:true,onSwitch:true};
  const MENU_DEFAULTS = {url:true,text:true,image:true,bundle:true};
  const DEFAULTS = {
    W:{name:"Google 検索",url:"https://www.google.com/webhp?hl=ja",hotkey:"W"},
    S:{name:"Dot（自分のURLを設定）",url:"",hotkey:"S"},
    A:{name:"ChatGPT",url:"https://chatgpt.com/",hotkey:"A"},
    r_grok:{name:"Grok",url:"https://grok.com/",hotkey:""},
    r_claude:{name:"Claude",url:"https://claude.ai/new",hotkey:""},
    r_gemini:{name:"Gemini",url:"https://gemini.google.com/app",hotkey:""}
  };
  function normalizeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch { return ""; }
  }
  function validate(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("呼び出し先設定が不正です。");
    const result = {}, seen = new Set(), keys = new Set();
    for (const [id,row] of Object.entries(input)) {
      if (!/^(?:[WSA]|r_[a-z0-9_-]+)$/.test(id) || !row || typeof row.name !== "string" || typeof row.url !== "string") throw Error("呼び出し先の設定が不正です。");
      const name = row.name.trim(), raw = row.url.trim(), url = normalizeUrl(raw), hotkey = row.hotkey ?? "";
      if (!name || name.length > 40) throw Error("表示名は1〜40文字にしてください。");
      if (raw && !url) throw Error("認証情報を含まないHTTPS URLを登録してください。");
      if (url && seen.has(url)) throw Error("同じURLを重複登録できません。");
      if (!["","W","S","A"].includes(hotkey) || (hotkey && keys.has(hotkey))) throw Error("W/S/Aの割り当ては重複できません。");
      if (url) seen.add(url);
      if (hotkey) keys.add(hotkey);
      result[id] = {name,url,hotkey};
    }
    return result;
  }
  async function load() {
    const saved = await chrome.storage.local.get(KEY);
    if (saved[KEY] !== undefined) return validate(saved[KEY]);
    const old = (await chrome.storage.local.get(OLD_KEY))[OLD_KEY];
    if (old === undefined) return validate(DEFAULTS);
    if (!old || !["W","S","A"].every(k => old[k])) throw Error("旧設定を読み込めません。");
    return validate(Object.fromEntries(["W","S","A"].map(k=>[k,{...old[k],hotkey:k}])));
  }
  function validateClose(value) {
    if (!value || typeof value.onClear !== "boolean" || typeof value.onSwitch !== "boolean") throw Error("右タブ閉鎖設定が不正です。");
    return {onClear:value.onClear,onSwitch:value.onSwitch};
  }
  function validateMenus(value) {
    if (!value || !Object.keys(MENU_DEFAULTS).every(k=>typeof value[k]==="boolean")) throw Error("右クリック設定が不正です。");
    return Object.fromEntries(Object.keys(MENU_DEFAULTS).map(k=>[k,value[k]]));
  }
  function validateFrame(value) {
    if(!value||typeof value.enabled!=="boolean"||typeof value.left!=="string"||typeof value.right!=="string"||
       !/^#[0-9a-f]{6}$/i.test(value.left)||!/^#[0-9a-f]{6}$/i.test(value.right)||
       !Number.isInteger(value.width)||value.width<2||value.width>12)throw Error("アクティブ枠の設定が不正です。");
    return {enabled:value.enabled,left:value.left.toLowerCase(),right:value.right.toLowerCase(),width:value.width};
  }
  async function loadFrame(){const s=await chrome.storage.local.get(FRAME_KEY);return validateFrame(s[FRAME_KEY]===undefined?FRAME_DEFAULTS:s[FRAME_KEY]);}
  async function loadClose() { const s=await chrome.storage.local.get(CLOSE_KEY);return validateClose(s[CLOSE_KEY]??CLOSE_DEFAULTS); }
  async function loadMenus() { const s=await chrome.storage.local.get(MENU_KEY);return validateMenus(s[MENU_KEY]??MENU_DEFAULTS); }
  async function loadConsent() { return (await chrome.storage.local.get(CONSENT_KEY))[CONSENT_KEY]===true; }
  async function loadImageConsent() { return (await chrome.storage.local.get(IMAGE_KEY))[IMAGE_KEY]===true; }
  async function save(slots,close,consent,menus,imageConsent,frame) {
    const verified=validate(slots);
    if (typeof consent!=="boolean" || typeof imageConsent!=="boolean") throw Error("転送許可設定が不正です。");
    const data={[KEY]:verified,[CLOSE_KEY]:validateClose(close),[CONSENT_KEY]:consent,[MENU_KEY]:validateMenus(menus),[IMAGE_KEY]:imageConsent};
    if(frame!==undefined)data[FRAME_KEY]=validateFrame(frame);
    await chrome.storage.local.set(data);
    return verified;
  }
  return {FRAME_KEY,FRAME_DEFAULTS,validateFrame,loadFrame,KEY,OLD_KEY,CLOSE_KEY,CONSENT_KEY,IMAGE_KEY,MENU_KEY,DEFAULTS,CLOSE_DEFAULTS,MENU_DEFAULTS,normalizeUrl,validate,load,loadClose,loadMenus,loadConsent,loadImageConsent,save};
})();
