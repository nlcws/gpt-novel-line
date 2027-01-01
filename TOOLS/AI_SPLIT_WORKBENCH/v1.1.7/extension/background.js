// AI Split Workbench B (Manifest V3)
importScripts("config.js");
// Transfers only on explicit user invocation. Never submits a search.
const GOOGLE_HOSTS = new Set(["google.com", "www.google.com", "google.co.jp", "www.google.co.jp"]);

function parseWebUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function isAiMode(value) {
  const url = parseWebUrl(value);
  return !!url && url.protocol === "https:" && GOOGLE_HOSTS.has(url.hostname) &&
    ((url.pathname === "/search" && url.searchParams.get("udm") === "50") ||
      url.pathname === "/aimode" || url.pathname.startsWith("/aimode/"));
}

function splitId(tab) {
  return Number.isInteger(tab.splitViewId) && tab.splitViewId >= 0 ? tab.splitViewId : null;
}

// Explicitly paired right-side Google pages may be used even before AI Mode is selected.
function isPairedGooglePage(value) {
  const url = parseWebUrl(value);
  return !!url && url.protocol === "https:" && GOOGLE_HOSTS.has(url.hostname) &&
    (["/", "/webhp", "/search", "/aimode"].includes(url.pathname) ||
      url.pathname.startsWith("/aimode/"));
}

function isGptPage(value) {
  const url = parseWebUrl(value);
  if (!url || url.origin !== "https://chatgpt.com") return false;
  return url.pathname === "/" || /^\/c\/[^/]+(?:\/)?$/.test(url.pathname) ||
    /^\/g\/[^/]+(?:\/.*)?$/.test(url.pathname) ||
    /^\/project\/[^/]+(?:\/.*)?$/.test(url.pathname);
}

function pairedTargetKind(value) {
  if (isPairedGooglePage(value)) return "Google";
  if (isDotPage(value)) return "DOT";
  if (isGptPage(value)) return "GPT";
  const url = parseWebUrl(value);
  if (url?.origin === "https://grok.com") return "Grok";
  if (url?.origin === "https://claude.ai") return "Claude";
  if (url?.origin === "https://gemini.google.com") return "Gemini";
  return null;
}

function pickDestination(source, tabs) {
  const id = splitId(source);
  if (id === null) return null;
  // Hard boundary: only the immediate right pane in this exact split pair.
  const peers = tabs.filter(tab => tab.id !== source.id &&
    tab.windowId === source.windowId && splitId(tab) === id);
  if (peers.length !== 1) return null;
  const peer = peers[0];
  return peer.index === source.index + 1 && pairedTargetKind(peer.url) ? peer : null;
}

let lastStatus = null;
async function status(tabId, label, title) {
  lastStatus = {label,message:title};
  if (!Number.isInteger(tabId)) return;
  await Promise.allSettled([
    chrome.action.setBadgeText({ tabId, text: label }),
    chrome.action.setBadgeBackgroundColor({ tabId, color: label === "OK" ? "#16803c" : "#b45309" }),
    chrome.action.setTitle({ tabId, title: "AI Split Workbench — " + title })
  ]);
}

// Runs only in the source tab to which activeTab grants access.
function readSelection(expectedUrl) {
  if (location.href !== expectedUrl) return { changed: true };
  const el=document.activeElement;
  let selected=window.getSelection()?.toString()||"";
  if (!selected && el && el.type!=="password" && typeof el.selectionStart==="number" && typeof el.selectionEnd==="number" && typeof el.value==="string") selected=el.value.slice(el.selectionStart,el.selectionEnd);
  selected=selected.trim();
  return { text: selected };
}

// Runs in the exact approved destination tab. New services use only observed editor markers.
async function insertPayload(text, expectedUrl) {
  if (location.href !== expectedUrl) return { state: "changed" };
  const visible = el => !el.disabled && !el.readOnly &&
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== "hidden";
  const isChat = location.origin === "https://chatgpt.com";
  const extraSelectors = {
    "https://grok.com": ['[data-testid="chat-input"] [contenteditable="true"][role="textbox"][data-query-bar-editor]'],
    "https://claude.ai": ['[data-testid="chat-input"][contenteditable="true"][role="textbox"][data-composer-editor="marlin"]'],
    "https://gemini.google.com": ['[contenteditable="true"][role="textbox"][data-lexical-editor="true"][data-test-id="prompt-input"]']
  };
  // No generic textarea/contenteditable fallback for the added services.
  const extra = extraSelectors[location.origin];
  const strictCheck = isChat || !!extra;
  const selectors = extra || (isChat ? [
    '#prompt-textarea[contenteditable="true"], textarea#prompt-textarea',
    '[data-testid="prompt-textarea"][contenteditable="true"], textarea[data-testid="prompt-textarea"]',
    'textarea[placeholder*="メッセージ"], textarea[aria-label*="メッセージ"], textarea[placeholder*="Message"], textarea[aria-label*="Message"], textarea[placeholder*="聞いて"]',
    '[contenteditable="true"][role="textbox"], textarea[role="textbox"]',
    'textarea, [contenteditable="true"]'
  ] : [
    'textarea[aria-label*="質問"], textarea[placeholder*="質問"], textarea[aria-label*="Ask"], textarea[placeholder*="Ask"]',
    'textarea[name="q"], textarea[role="combobox"]',
    '[contenteditable="true"][role="textbox"], rich-textarea [contenteditable="true"]',
    'textarea'
  ]);
  let input = null;
  for (const selector of selectors) {
    const candidates = [...document.querySelectorAll(selector)].filter(el =>
      visible(el) && !el.closest?.("#search-gemini-bridge-copy"));
    if (candidates.length === 1) { input = candidates[0]; break; }
    if (candidates.length > 1) break; // Never guess which input is the composer.
  }

  if (input) {
    if (input.tagName === "TEXTAREA" || input.tagName === "INPUT") {
      const before = input.value;
      const next = before + (before ? "\n" : "") + text;
      try {
        input.focus();
        const p = input.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(p, "value")?.set;
        if (setter) setter.call(input, next); else input.value = next;
        input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text }));
        if (input.value === next) return { state: "inserted" };
        if (input.value !== before) return { state: "partial" };
      } catch {
        if (input.value === next) return { state: "inserted" };
        if (input.value !== before) return { state: "partial" };
      }
    } else {
      const rawBefore = strictCheck ? (input.innerText ?? input.textContent ?? "") : (input.textContent || "");
      const before = extra && !rawBefore.trim() ? "" : rawBefore;
      const suffix = (before ? "\n" : "") + text;
      try {
        input.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(input);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        if (location.origin === "https://gemini.google.com" || location.origin === "https://claude.ai") {
          // These editors may commit and replace their DOM asynchronously.
          // Attempt insertion exactly once; never copy the same payload as a fallback
          // when the browser accepted the command but the final draft is uncertain.
          let accepted=false, threw=false, sawChange=false;
          try { accepted=document.execCommand("insertText", false, suffix)===true; }
          catch { threw=true; }
          const norm=value=>value.replace(/\r\n/g,"\n").replace(/\u00a0/g," ").trimEnd();
          const original=norm(rawBefore), expected=norm(before+suffix);
          for(const delay of [0,80,200,400,600]) {
            if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
            if(location.href!==expectedUrl)return {state:"uncertain"};
            const fields=[...document.querySelectorAll(extra[0])].filter(el=>visible(el)&&!el.closest?.("#search-gemini-bridge-copy"));
            if(fields.length!==1)continue;
            const current=norm(fields[0].innerText??fields[0].textContent??"");
            if(current!==original)sawChange=true;
            if(current===expected&&expected!==original)return {state:"inserted"};
          }
          if(sawChange)return {state:"partial"};
          if(accepted||threw)return {state:"uncertain"};
          // The operation was rejected and no change was observed. Manual fallback below.
        } else {
        document.execCommand("insertText", false, suffix);
        if (strictCheck) {
          const after = input.innerText ?? input.textContent ?? "";
          const normalize = value => value.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").trimEnd();
          if (normalize(after) === normalize(before + suffix) && after !== before) return { state: "inserted" };
          if (extra ? normalize(after) !== normalize(rawBefore) : after !== rawBefore) return { state: "partial" };
        } else {
          if ((input.innerText || input.textContent || "").includes(text)) return { state: "inserted" };
          if ((input.textContent || "") !== before) return { state: "partial" };
        }
        }
      } catch {
        const after = strictCheck ? (input.innerText ?? input.textContent ?? "") : (input.textContent || "");
        if (after !== rawBefore) return { state: "partial" };
      }
    }
  }

  // No verified input: preserve the payload in a user-visible manual-copy panel.
  // An unfocused tab may deny Clipboard API access; never claim copying succeeded without confirmation.
  try {
    await navigator.clipboard.writeText(text);
    return { state: "copied" };
  } catch {}
  const previous = document.getElementById("search-gemini-bridge-copy");
  if (previous) previous.remove();
  const panel = document.createElement("section");
  panel.id = "search-gemini-bridge-copy";
  panel.style.cssText = "position:fixed;z-index:2147483647;right:16px;bottom:16px;width:min(420px,90vw);padding:16px;background:#fff;color:#111;border:1px solid #aaa;border-radius:10px;box-shadow:0 4px 18px #0005;font:14px sans-serif";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "右側のAIへの手動貼り付け");
  const message = document.createElement("p");
  message.textContent = (input ? "入力欄への自動追記を確認できませんでした。" : "入力欄を特定できませんでした。") + "下の内容をコピーして、右側のAIの入力欄へ貼り付けてください。";
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "width:100%;height:110px;display:block;box-sizing:border-box";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "コピー";
  copy.addEventListener("click", async () => {
    field.focus();
    field.select();
    try {
      await navigator.clipboard.writeText(field.value);
      copy.textContent = "コピー済み";
    } catch {
      copy.textContent = "Ctrl+Cでコピー";
    }
  });
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "閉じる";
  close.style.marginLeft = "12px";
  close.addEventListener("click", () => panel.remove());
  panel.append(message, field, copy, close);
  document.body.append(panel);
  return { state: "manual" };
}

// Exact left/right identity is checked independently from ability to read the page.
function exactRight(source,tabs) {
  const id=splitId(source);
  if(id===null)return null;
  const peers=tabs.filter(t=>t.id!==source.id&&t.windowId===source.windowId&&splitId(t)===id);
  return peers.length===1&&pairedRight(source,peers[0])?peers[0]:null;
}
async function pairStill(source,dest,requireActive=true) {
  const tabs=await chrome.tabs.query({windowId:source.windowId});
  const left=tabs.find(t=>t.id===source.id), right=left&&exactRight(left,tabs);
  return sameTabState(left,source)&&sameTabState(right,dest)&&(!requireActive||left.active);
}
const previews=new Map();
function expirePreview(id) {previews.delete(id);}
async function captureGeometry(expectedUrl) {
  if(location.href!==expectedUrl)return null;
  return {w:innerWidth,h:innerHeight,dpr:devicePixelRatio};
}
async function makePreview(source,dest,text,image,mode) {
  // Never store screen pixels in browser persistent storage or in a destination page.
  const id=crypto.randomUUID(), row={source,dest,text,image,mode,expires:Date.now()+300000};
  previews.set(id,row);
  setTimeout(()=>expirePreview(id),300000);
  try {
    const win=await chrome.windows.create({url:chrome.runtime.getURL("preview.html")+"#"+id,type:"popup",width:780,height:760,focused:true});
    row.windowId=win.id;
  }catch(e){expirePreview(id);throw e;}
}
async function bridge(clickedTab,mode="reference",contextText) {
  const id=clickedTab?.id, needsImage=mode==="image"||mode==="bundle";
  const needsText=mode!=="image";
  try {
    if((needsText&&!await AISplitConfig.loadConsent())||(needsImage&&!await AISplitConfig.loadImageConsent())){
      await status(id,"ERR","必要な転送許可を設定で有効にしてください。");await chrome.runtime.openOptionsPage();return;
    }
    if(!Number.isInteger(id)||!parseWebUrl(clickedTab.url)){
      await status(id,"ERR","参照元の通常Webページを選択してください。");return;
    }
    const tabs=await chrome.tabs.query({windowId:clickedTab.windowId});
    const source=tabs.find(t=>t.id===id),dest=source&&exactRight(source,tabs);
    if(!source||!source.active||source.url!==clickedTab.url||!dest){
      await status(id,"ERR","現在の分割ペアの左側から実行してください。");return;
    }
    if(!needsImage&&!pairedTargetKind(dest.url)){
      await status(id,"ERR","右側サイトは自動テキスト転送に非対応です。呼び出しのみ可能です。");return;
    }
    let selected="";
    if(["reference","text","bundle"].includes(mode)){
      if(typeof contextText==="string")selected=contextText.trim();
      else {
        const [read]=await chrome.scripting.executeScript({target:{tabId:id},args:[source.url],func:readSelection});
        if(!read?.result||read.result.changed){await status(id,"ERR","参照元の状態を確認できません。");return;}
        selected=read.result.text||"";
      }
      if(!selected&&["text","bundle"].includes(mode)){await status(id,"ERR","テキストが選択されていません。");return;}
    }
    const outgoingUrl=new URL(source.url);outgoingUrl.username="";outgoingUrl.password="";
    let payload="";
    if(mode==="url")payload=outgoingUrl.href;
    else if(mode==="text")payload=selected;
    else if(mode==="reference"||mode==="bundle"){
      payload="【参照タブ】"+(source.title||"")+"\n"+outgoingUrl.href+(selected?"\n\n【選択抜粋】\n"+selected:"")+"\n\n";
    }
    if(!await pairStill(source,dest)){await status(id,"ERR","分割ペアが変わったため中止しました。");return;}
    if(needsImage){
      const [geo]=await chrome.scripting.executeScript({target:{tabId:id},args:[source.url],func:captureGeometry});
      const g=geo?.result;
      if(!g||!Number.isFinite(g.w)||!Number.isFinite(g.h)||!Number.isFinite(g.dpr)||g.w<=0||g.h<=0||!await pairStill(source,dest))throw Error("撮影範囲を確認できません。");
      const image=await chrome.tabs.captureVisibleTab(source.windowId,{format:"png"});
      if(!await pairStill(source,dest)||typeof image!=="string"||!image.startsWith("data:image/png;base64,"))throw Error("画像の取得・分割照合に失敗しました。");
      // Refuse an unexpected whole-window image (or any mismatch): no guessing/cropping.
      const bitmap=await createImageBitmap(await (await fetch(image)).blob());
      const ok=Math.abs(bitmap.width-g.w*g.dpr)<=Math.max(4,2*g.dpr)&&Math.abs(bitmap.height-g.h*g.dpr)<=Math.max(4,2*g.dpr);
      bitmap.close();
      if(!ok)throw Error("撮影画像の寸法が左側表示範囲と一致しません。");
      if(!await pairStill(source,dest))throw Error("撮影後に分割状態が変わりました。");
      await makePreview(source,dest,payload,image,mode);
      await status(id,"COPY","撮影完了。プレビューで内容を確認し、右側へ貼り付けてください。");
      return;
    }
    const [written]=await chrome.scripting.executeScript({target:{tabId:dest.id},args:[payload,dest.url],func:insertPayload});
    const state=written?.result?.state;
    if(state==="inserted")await status(id,"OK","右側の入力欄に転送しました。確認後に送信してください。");
    else if(state==="copied"||state==="manual")await status(id,"COPY","自動追記できません。コピーして右側へ貼り付けてください。");
    else if(state==="partial"||state==="uncertain")await status(id,"CHK","追記結果を確定できません。重複を避けるため右側の入力欄を確認してください。");
    else await status(id,"ERR","転送結果を確認できませんでした。");
  }catch(e){console.warn("AI Split Workbench",e);await status(id,"ERR","取得・転送失敗："+(e?.message||"ページ・権限を確認してください。"));}
}

function isDotPage(value) {
  const url = parseWebUrl(value);
  return !!url && url.origin === "https://chatgpt.com" &&
    /^\/dots\/[^/]+\/?$/.test(url.pathname);
}

// v1.7: native split switching and non-destructive clear.
const OPEN_COMMANDS = { open_google_split: "W", open_dot_split: "S", open_gpt_split: "A" };
const STORAGE_KEY = "genericSplitTabsV1";
let memory = {};
let queue = Promise.resolve();

function enqueue(job) {
  const next = queue.then(job);
  queue = next.catch(error => console.warn("AI split operation:", error));
  return next;
}

async function registry() {
  try {
    const saved = await chrome.storage.session.get(STORAGE_KEY);
    if (saved[STORAGE_KEY] && typeof saved[STORAGE_KEY] === "object") memory = saved[STORAGE_KEY];
  } catch (error) { console.warn("AI tab session registry unavailable:", error); }
  return memory;
}

async function saveRegistry(value) {
  memory = value;
  try { await chrome.storage.session.set({ [STORAGE_KEY]: value }); }
  catch (error) { console.warn("AI tab session registry unavailable:", error); }
}

async function safeGet(id) {
  if (!Number.isInteger(id)) return null;
  try { return await chrome.tabs.get(id); } catch { return null; }
}

function sameTabState(a,b) {
  return !!a && !!b && a.id === b.id && a.windowId === b.windowId &&
    a.url === b.url && a.index === b.index && a.splitViewId === b.splitViewId;
}

function compatible(a,b) {
  return a && b && a.windowId === b.windowId && a.pinned === b.pinned && a.groupId === b.groupId;
}

function unsplitTab(tab) {
  return !!tab && tab.splitViewId === -1;
}

function pairedRight(left,right) {
  return compatible(left,right) && splitId(left) !== null &&
    splitId(left) === splitId(right) && right.index === left.index + 1;
}

function matchesLaunch(value, launch) {
  const normalized = AISplitConfig.normalizeUrl(value);
  const base = AISplitConfig.normalizeUrl(launch);
  if (!normalized || !base) return false;
  if (normalized === base) return true;
  const actual = new URL(normalized), expected = new URL(base);
  if (isPairedGooglePage(base)) return isPairedGooglePage(normalized);
  if (isDotPage(base)) return isDotPage(normalized) &&
    actual.pathname.replace(/\/$/,"") === expected.pathname.replace(/\/$/,"");
  if (isGptPage(base)) {
    if (!isGptPage(normalized)) return false;
    if (expected.pathname === "/") return true;
    const segments = expected.pathname.split("/").filter(Boolean);
    if (segments[0] === "g" || segments[0] === "project") {
      const prefix = "/" + segments.slice(0,2).join("/");
      return actual.pathname === prefix || actual.pathname.startsWith(prefix+"/");
    }
    return actual.pathname.replace(/\/$/,"") === expected.pathname.replace(/\/$/,"");
  }
  // Custom non-supported HTTPS pages are launch-only. Reuse follows the same origin.
  return actual.origin === expected.origin;
}

function identifyRightSlot(tab, records, slots) {
  const known = Object.keys(slots).filter(key =>
    records[key]?.tabId === tab.id && matchesLaunch(tab.url, records[key].launchUrl));
  if (known.length === 1) return known[0];
  const actual = AISplitConfig.normalizeUrl(tab.url);
  const exact = Object.keys(slots).filter(key => actual && actual === slots[key].url);
  if (exact.length === 1) return exact[0];
  const possible = Object.keys(slots).filter(key => slots[key].url && matchesLaunch(tab.url,slots[key].url));
  return possible.length === 1 ? possible[0] : null;
}

function rememberRight(records, slot, tab, slots) {
  if (!slot || !tab) return;
  const already = records[slot];
  if (already?.tabId === tab.id && matchesLaunch(tab.url,already.launchUrl)) return;
  const launchUrl = slots[slot]?.url;
  if (launchUrl && matchesLaunch(tab.url,launchUrl)) records[slot] = {tabId:tab.id,launchUrl};
}

async function currentContext(slots, all) {
  const active = await chrome.tabs.query({ active: true, currentWindow: true });
  if (active.length !== 1) return { error: "アクティブタブを特定できません。" };
  const tab = active[0];
  if (!Number.isInteger(tab.id)) {
    return { tab, error: "参照元のタブを特定できません。" };
  }
  const id = splitId(tab);
  if (!Number.isInteger(tab.splitViewId) ||
      typeof chrome.tabs.createSplit !== "function" ||
      typeof chrome.tabs.unsplit !== "function") {
    return { tab, error: "Chrome 155以降の分割APIが必要です。" };
  }
  if (id === null) return { tab, left: tab, right: null, rightKind: null };
  const windowTabs = await chrome.tabs.query({ windowId: tab.windowId });
  const pair = windowTabs.filter(t => splitId(t) === id).sort((a,b) => a.index-b.index);
  if (pair.length !== 2 || !pair.some(t => t.id === tab.id) ||
      !pairedRight(pair[0],pair[1])) {
    return { tab, error: "現在の分割ペアを確認できません。" };
  }
  const [left,right] = pair;
  const records = all[String(left.id)] || {};
  const rightKind = identifyRightSlot(right, records, slots);

  return { tab,left,right,rightKind };
}

async function recheck(ctx) {
  const [active] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!active || active.id !== ctx.tab.id) return false;
  const left = await safeGet(ctx.left.id);
  const right = ctx.right && await safeGet(ctx.right.id);
  return sameTabState(left,ctx.left) && (ctx.right ? sameTabState(right,ctx.right) &&
    pairedRight(left,right) : unsplitTab(left));
}

async function unlink(ctx) {
  await chrome.tabs.unsplit(ctx.left.splitViewId);
  const [left,right] = await Promise.all([safeGet(ctx.left.id),safeGet(ctx.right.id)]);
  if (!unsplitTab(left) || !unsplitTab(right) || !compatible(left,right)) {
    throw Error("分割解除後の状態を確認できません。");
  }
  return left;
}

async function restoreOld(ctx, moved) {
  if (!ctx?.right) return false;
  try {
    let left = await safeGet(ctx.left.id), right = await safeGet(ctx.right.id);
    if (pairedRight(left,right)) return true;
    // Undo only the move performed by this invocation, and only on an unpaired tab.
    if (moved) {
      const tab = await safeGet(moved.id);
      if (unsplitTab(tab) && tab.windowId === moved.windowId && tab.index === moved.afterIndex) {
        await chrome.tabs.move(tab.id,{index:moved.beforeIndex});
      }
      left = await safeGet(ctx.left.id); right = await safeGet(ctx.right.id);
    }
    if (!unsplitTab(left) || !unsplitTab(right) || !compatible(left,right) ||
        right.index !== left.index+1 || left.url !== ctx.left.url || right.url !== ctx.right.url) return false;
    await chrome.tabs.createSplit([left.id,right.id]);
    const verified = pairedRight(await safeGet(left.id),await safeGet(right.id));
    if (verified) await chrome.tabs.update(left.id,{active:true});
    return verified;
  } catch (error) {
    console.warn("Split recovery could not be verified:",error);
    return false;
  }
}

// Close only the exact old right tab, after a verified new pair or clear.
function forgetRight(all, tabId) {
  for (const records of Object.values(all)) {
    if (!records || typeof records !== "object") continue;
    for (const key of Object.keys(records)) {
      if (records[key]?.tabId === tabId) delete records[key];
    }
  }
}

async function closeExactRight(ctx, newRightId) {
  const left = await safeGet(ctx.left.id);
  const oldRight = await safeGet(ctx.right?.id);
  if (!left || !oldRight || left.id === oldRight.id ||
      oldRight.id === newRightId || !unsplitTab(oldRight) || oldRight.active ||
      oldRight.url !== ctx.right.url || oldRight.windowId !== ctx.right.windowId ||
      left.url !== ctx.left.url || left.windowId !== ctx.left.windowId || !left.active) return false;
  if (newRightId !== null) {
    const newRight = await safeGet(newRightId);
    if (!pairedRight(left,newRight)) return false;
  } else if (!unsplitTab(left)) return false;

  await chrome.tabs.remove(oldRight.id);
  const remaining = await chrome.tabs.query({windowId:ctx.left.windowId});
  return remaining.some(tab => tab.id === left.id) &&
    !remaining.some(tab => tab.id === oldRight.id);
}

async function switchAssistant(kind) {
  let ctx, moved = null, detached = false;
  try {
    let slots;
    try { slots = await AISplitConfig.load(); } catch { await chrome.runtime.openOptionsPage(); return; }
    const launchUrl = slots[kind]?.url;
    if (!launchUrl) {
      await chrome.runtime.openOptionsPage();
      return;
    }
    const label = slots[kind].name;
    const close = await AISplitConfig.loadClose();
    const all = await registry();
    ctx = await currentContext(slots,all);
    if (ctx.error) { await status(ctx.tab?.id,"ERR",ctx.error); return; }
    const id = ctx.left.id;
    const records = { ...(all[String(id)] || {}) };
    if (ctx.right) rememberRight(records,ctx.rightKind,ctx.right,slots);
    if (ctx.rightKind === kind && records[kind]?.launchUrl === launchUrl) {
      all[String(id)] = records; await saveRegistry(all);
      await status(id,"OK","右側はすでに " + label + " です。");
      return;
    }

    // Reuse only a known, safe standalone tab for this same left tab.
    let reuse = records[kind]?.launchUrl === launchUrl ? await safeGet(records[kind].tabId) : null;
    if (!unsplitTab(reuse) || !compatible(ctx.left,reuse) || reuse.id === id ||
        reuse.id === ctx.right?.id || !matchesLaunch(reuse.url,launchUrl)) reuse = null;

    if (!await recheck(ctx)) {
      await status(id,"ERR","参照元や分割ペアが変わったため中止しました。");
      return;
    }

    let left = ctx.left;
    if (ctx.right) {
      detached = true; // Attempt restoration if the API fails ambiguously.
      left = await unlink(ctx);
    }

    let right;
    if (reuse) {
      // Revalidate the remembered tab after unsplit.
      reuse = await safeGet(reuse.id);
      if (!unsplitTab(reuse) || !compatible(left,reuse) || !matchesLaunch(reuse.url,launchUrl)) {
        // It has become unavailable; leave it alone and create a new assistant tab.
        reuse = null;
      }
    }
    if (reuse) {
      if (reuse.index !== left.index+1) {
        const beforeIndex = reuse.index;
        const requestedIndex = reuse.index < left.index ? left.index : left.index+1;
        moved = { id:reuse.id, windowId:reuse.windowId, beforeIndex, afterIndex:requestedIndex };
        await chrome.tabs.move(reuse.id,{index:requestedIndex});
      }
      left = await safeGet(id);
      right = await safeGet(reuse.id);
      if (!unsplitTab(left) || !unsplitTab(right) || !compatible(left,right) ||
          right.index !== left.index+1 || !matchesLaunch(right.url,launchUrl) ||
          left.url !== ctx.left.url) throw Error("再利用先を隣接させられません。");
      await chrome.tabs.createSplit([left.id,right.id]);
    } else {
      // A new tab is separate, never navigate or close the old assistant.
      right = await chrome.tabs.create({
        windowId:left.windowId, splitWithTabId:left.id,
        url:launchUrl, active:false, pinned:!!left.pinned
      });
    }
    const [verifiedLeft,verifiedRight] = await Promise.all([safeGet(id),safeGet(right.id)]);
    if (!pairedRight(verifiedLeft,verifiedRight) || verifiedLeft.url !== ctx.left.url) {
      throw Error("切り替え後の分割状態を確認できません。");
    }
    // Do not record a different or unknown service if it redirected; retain the new tab.
    if (matchesLaunch(verifiedRight.url,launchUrl) ||
        AISplitConfig.normalizeUrl(verifiedRight.pendingUrl) === launchUrl) {
      records[kind] = {tabId:verifiedRight.id,launchUrl};
    }
    all[String(id)] = records;
    await saveRegistry(all);
    await chrome.tabs.update(id,{active:true});
    let closed = false;
    if (ctx.right && close.onSwitch && ctx.rightKind) {
      try { closed = await closeExactRight(ctx,verifiedRight.id); }
      catch (error) { console.warn("Old right tab close:",error); }
      if (closed) { forgetRight(all,ctx.right.id); await saveRegistry(all); }
      else {
        await status(id,"ERR",label + " への切り替えは完了。前の右タブは閉鎖を確認できませんでした。");
        return;
      }
    }
    await status(id,"OK",label + " を右側に " + (reuse ? "再表示" : "表示") + " しました。" +
      (closed ? "前の右タブを閉じました。" : "以前のタブは保持しています。"));
  } catch (error) {
    console.warn("AI split switch:",error);
    const restored = detached && await restoreOld(ctx,moved);
    await status(ctx?.left?.id ?? ctx?.tab?.id,"ERR",restored
      ? "切り替え失敗。元の分割を復元しました。"
      : "切り替えを確認できません。タブは閉じていません。現在の状態をご確認ください。");
  }
}

async function clearAssistantSplit() {
  let ctx;
  try {
    const slots = await AISplitConfig.load();
    const close = await AISplitConfig.loadClose();
    const all = await registry();
    ctx = await currentContext(slots,all);
    if (ctx.error) { await status(ctx.tab?.id,"ERR",ctx.error); return; }
    if (!ctx.right) { await status(ctx.left.id,"OK","分割されていません。"); return; }
    const records = { ...(all[String(ctx.left.id)]||{}) };
    rememberRight(records,ctx.rightKind,ctx.right,slots);
    all[String(ctx.left.id)] = records;
    if (!await recheck(ctx)) { await status(ctx.left.id,"ERR","分割ペアが変わったため中止しました。"); return; }
    await unlink(ctx);
    await saveRegistry(all);
    await chrome.tabs.update(ctx.left.id,{active:true});
    if (close.onClear && ctx.rightKind) {
      let closed = false;
      try { closed = await closeExactRight(ctx,null); }
      catch (error) { console.warn("Right tab close after clear:",error); }
      if (!closed) {
        await status(ctx.left.id,"ERR","分割解除は完了。右タブの閉鎖は確認できませんでした。左タブは保持しています。");
        return;
      }
      forgetRight(all,ctx.right.id);
      await saveRegistry(all);
      await status(ctx.left.id,"OK","分割を解除し、右側のタブを閉じました。");
    } else {
      await status(ctx.left.id,"OK","分割を解除しました。左・右とも通常タブとして保持しています。");
    }
  } catch (error) {
    console.warn("AI split clear:",error);
    await status(ctx?.left?.id ?? ctx?.tab?.id,"ERR","分割解除の状態を確認できません。タブは閉じていません。");
  }
}

const MENU_MODES={url:"URLを右側へ渡す",text:"選択テキストを右側へ渡す",image:"左のスクショを準備",bundle:"URL・選択TXT・スクショを準備"};
async function rebuildMenus(){
  await chrome.contextMenus.removeAll();
  const menus=await AISplitConfig.loadMenus();
  for(const [mode,title] of Object.entries(MENU_MODES)){
    if(!menus[mode])continue;
    await new Promise((resolve,reject)=>chrome.contextMenus.create({id:"asw-"+mode,title,contexts:mode==="text"||mode==="bundle"?["selection"]:["page","selection"],documentUrlPatterns:["http://*/*","https://*/*"]},()=>chrome.runtime.lastError?reject(Error(chrome.runtime.lastError.message)):resolve()));
  }
}
chrome.runtime.onInstalled.addListener(()=>enqueue(rebuildMenus));
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==="local"&&changes[AISplitConfig.MENU_KEY])enqueue(rebuildMenus);
  if(area==="local"&&(changes[AISplitConfig.IMAGE_KEY]||changes[AISplitConfig.CONSENT_KEY]))previews.clear();
});
chrome.contextMenus.onClicked.addListener((info,tab)=>{
  const mode=String(info.menuItemId).replace(/^asw-/,"");
  if(Object.hasOwn(MENU_MODES,mode))return enqueue(()=>bridge(tab,mode,info.selectionText));
});
chrome.commands.onCommand.addListener((command,tab)=>{
  if(Object.hasOwn(OPEN_COMMANDS,command))return enqueue(async()=>{
    const slots=await AISplitConfig.load(),key=Object.keys(slots).find(id=>slots[id].hotkey===OPEN_COMMANDS[command]);
    if(key)await switchAssistant(key);else await chrome.runtime.openOptionsPage();
  });
  if(command==="clear_ai_split")return enqueue(clearAssistantSplit);
  const mode={transfer_reference:"reference",transfer_url:"url",transfer_text:"text",transfer_image:"image",transfer_bundle:"bundle"}[command];
  if(mode)return enqueue(async()=>bridge(tab??(await chrome.tabs.query({active:true,currentWindow:true}))[0],mode));
});
chrome.windows.onRemoved.addListener(id=>{for(const [key,row] of previews)if(row.windowId===id)expirePreview(key);});
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  const own=sender.id===chrome.runtime.id;
  const base=chrome.runtime.getURL("");
  if(!own||typeof sender.url!=="string"||!sender.url.startsWith(base))return;
  if(msg?.asw==="control"&&sender.url===base+"popup.html"){
    enqueue(async()=>{
      lastStatus=null;
      if(msg.action==="clear")await clearAssistantSplit();
      else if(msg.action==="open"&&typeof msg.slot==="string")await switchAssistant(msg.slot);
      else throw Error("不明な操作");
      return lastStatus||{label:"INFO",message:"設定を確認してください。"};
    }).then(respond,e=>respond({label:"ERR",message:e.message}));return true;
  }
  if(msg?.asw==="preview"&&sender.url===base+"preview.html#"+msg.id){
    enqueue(async()=>{
      const row=previews.get(msg.id);
      if(!row||Date.now()>row.expires){expirePreview(msg.id);throw Error("プレビューの有効期限が切れました。");}
      if(msg.action==="close"){expirePreview(msg.id);return {ok:true};}
      if(!await AISplitConfig.loadImageConsent()||(row.mode==="bundle"&&!await AISplitConfig.loadConsent())){expirePreview(msg.id);throw Error("許可が無効です。");}
      if(!await pairStill(row.source,row.dest,false)){expirePreview(msg.id);throw Error("元の分割ペアが変わりました。");}
      if(msg.action==="read")return {image:row.image,text:row.text,expires:row.expires};
      if(msg.action==="text"&&row.mode==="bundle"){
        if(row.textAttempted)throw Error("テキスト追記は既に試行済みです。");
        if(!pairedTargetKind(row.dest.url))return {state:"unavailable"};
        row.textAttempted=true;
        const [r]=await chrome.scripting.executeScript({target:{tabId:row.dest.id},args:[row.text,row.dest.url],func:insertPayload});return r?.result||{state:"uncertain"};
      }
      if(msg.action==="focus"){
        await chrome.windows.update(row.dest.windowId,{focused:true});
        if(!await pairStill(row.source,row.dest,false))throw Error("復帰前に分割ペアが変わりました。");
        await chrome.tabs.update(row.dest.id,{active:true});
        const now=await safeGet(row.dest.id),win=await chrome.windows.get(row.dest.windowId);
        if(!now?.active||!win?.focused||!await pairStill(row.source,row.dest,false))throw Error("右側への復帰を確認できません。");
        return {ok:true};
      }
      throw Error("不明な操作");
    }).then(respond,e=>respond({error:e.message}));return true;
  }
});

importScripts("focus-frame.js");
