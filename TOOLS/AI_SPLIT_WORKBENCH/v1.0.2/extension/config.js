// Shared local-only configuration; no account IDs or external settings sync.
globalThis.AISplitConfig = (() => {
  const KEY = "aiSplitWorkbenchSlotsV1";
  const CLOSE_KEY = "aiSplitWorkbenchCloseV1";
  const CONSENT_KEY = "aiSplitWorkbenchTransferConsentV1";
  const CLOSE_DEFAULTS = {onClear:false,onSwitch:false};
  const DEFAULTS = {
    W:{name:"Google 検索",url:"https://www.google.com/webhp?hl=ja"},
    S:{name:"カスタム",url:""},
    A:{name:"ChatGPT",url:"https://chatgpt.com/"}
  };
  function normalizeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      if (url.protocol !== "https:" || url.username || url.password) return "";
      return url.href;
    } catch { return ""; }
  }
  function validate(input) {
    const result = {}, seen = new Set();
    for (const key of ["W","S","A"]) {
      const row = input?.[key];
      if (!row || typeof row.name !== "string" || typeof row.url !== "string") {
        throw Error(key + " の設定が不足しています。");
      }
      const name = row.name.trim();
      if (!name || name.length>40) throw Error(key + " の名前は1〜40文字にしてください。");
      const raw = row.url.trim(), url = normalizeUrl(raw);
      if (raw && !url) throw Error(key + " のURLは認証情報を含まないHTTPS URLにしてください。");
      if (url && seen.has(url)) throw Error("同じURLを複数の枠に登録しないでください。");
      if (url) seen.add(url);
      result[key] = {name,url};
    }
    return result;
  }
  async function load() {
    const saved = await chrome.storage.local.get(KEY);
    return validate(saved[KEY] === undefined ? DEFAULTS : saved[KEY]);
  }
  function validateClose(value) {
    if (!value || typeof value.onClear !== "boolean" || typeof value.onSwitch !== "boolean")
      throw Error("右タブの閉鎖設定を確認できません。");
    return {onClear:value.onClear,onSwitch:value.onSwitch};
  }
  async function loadClose() {
    const saved = await chrome.storage.local.get(CLOSE_KEY);
    return validateClose(saved[CLOSE_KEY] === undefined ? CLOSE_DEFAULTS : saved[CLOSE_KEY]);
  }
  async function loadConsent() {
    const saved = await chrome.storage.local.get(CONSENT_KEY);
    return saved[CONSENT_KEY] === true;
  }
  async function save(slots, close, consent) {
    const verified = validate(slots);
    const data = {[KEY]:verified};
    if (close !== undefined) data[CLOSE_KEY] = validateClose(close);
    if (consent !== undefined) {
      if (typeof consent !== "boolean") throw Error("転送の確認設定が不正です。");
      data[CONSENT_KEY] = consent;
    }
    await chrome.storage.local.set(data);
    return verified;
  }
  return { KEY, CLOSE_KEY, CONSENT_KEY, DEFAULTS, CLOSE_DEFAULTS, normalizeUrl, validate, validateClose, load, loadClose, loadConsent, save };
})();
