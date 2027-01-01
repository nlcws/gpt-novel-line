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

async function status(tabId, label, title) {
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
  const selected = window.getSelection()?.toString().trim() || "";
  return { text: selected };
}

// Runs in the exact approved Google host + AI Mode tab.
async function insertPayload(text, expectedUrl) {
  if (location.href !== expectedUrl) return { state: "changed" };
  const visible = el => !el.disabled && !el.readOnly &&
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== "hidden";
  const isChat = location.origin === "https://chatgpt.com";
  const selectors = isChat ? [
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
  ];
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
      const before = isChat ? (input.innerText ?? input.textContent ?? "") : (input.textContent || "");
      const suffix = (before ? "\n" : "") + text;
      try {
        input.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(input);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        document.execCommand("insertText", false, suffix);
        if (isChat) {
          const after = input.innerText ?? input.textContent ?? "";
          const normalize = value => value.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").trimEnd();
          if (normalize(after) === normalize(before + suffix) && after !== before) return { state: "inserted" };
          if (after !== before) return { state: "partial" };
        } else {
          if ((input.innerText || input.textContent || "").includes(text)) return { state: "inserted" };
          if ((input.textContent || "") !== before) return { state: "partial" };
        }
      } catch {
        const after = isChat ? (input.innerText ?? input.textContent ?? "") : (input.textContent || "");
        if (after !== before) return { state: "partial" };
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
  message.textContent = "入力欄を特定できませんでした。下の内容をコピーして、右側のAIの入力欄へ貼り付けてください。";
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

async function bridge(clickedTab) {
  // First-use consent: do not read page content or begin transfer until enabled.
  let consent = false;
  try { consent = await AISplitConfig.loadConsent(); } catch {}
  if (!consent) {
    await status(clickedTab?.id,"ERR","転送する情報をオプションで確認し、許可してから実行してください。");
    await chrome.runtime.openOptionsPage();
    return;
  }
  const source = clickedTab;
  const id = source?.id;
  try {
    if (!Number.isInteger(id) || !parseWebUrl(source.url)) {
      await status(id, "ERR", "参照元のWebページを選択してください。");
      return;
    }
    const tabs = await chrome.tabs.query({ windowId: source.windowId });
    const liveSource = tabs.find(tab => tab.id === id);
    if (!liveSource || liveSource.url !== source.url || !Number.isInteger(liveSource.splitViewId)) {
      await status(id, "ERR", "参照元または分割状態を確認できないため中止しました。");
      return;
    }
    const dest = pickDestination(liveSource, tabs);
    if (!dest) {
      await status(id, "ERR", "分割ペアの左側から実行し、右側に対応AIを開いてください。その他のHTTPSサイトは呼び出し専用です。");
      return;
    }
    const [read] = await chrome.scripting.executeScript({
      target: { tabId: id },
      args: [source.url],
      func: readSelection
    });
    if (!read?.result || read.result.changed) {
      await status(id, "ERR", "参照元が変わったため中止しました。");
      return;
    }
    const outgoingUrl = new URL(source.url);
    outgoingUrl.username = ""; outgoingUrl.password = "";
    let payload = "【参照タブ】" + (source.title || "") + "\n" + outgoingUrl.href;
    if (read.result.text) payload += "\n\n【選択抜粋】\n" + read.result.text;
    payload += "\n\n";
    // Validate that the chosen pairing is still current before any injection.
    const latest = await chrome.tabs.query({ windowId: source.windowId });
    const latestSource = latest.find(tab => tab.id === id);
    const latestDest = latestSource && pickDestination(latestSource, latest);
    if (!latestSource || latestSource.url !== liveSource.url ||
        latestSource.splitViewId !== liveSource.splitViewId ||
        !latestDest || latestDest.id !== dest.id || latestDest.url !== dest.url ||
        latestDest.splitViewId !== dest.splitViewId) {
      await status(id, "ERR", "分割ペアまたは参照先が変わったため中止しました。");
      return;
    }
    const [written] = await chrome.scripting.executeScript({
      target: { tabId: dest.id },
      args: [payload, dest.url],
      func: insertPayload
    });
    const state = written?.result?.state;
    if (state === "inserted") await status(id, "OK", pairedTargetKind(dest.url) + " の入力欄に転送しました。内容確認後、ご自身で送信してください。");
    else if (state === "copied") await status(id, "COPY", "コピー済み。右側のAIへCtrl+Vで貼り付けてください。");
    else if (state === "manual") await status(id, "COPY", "右側のAIのコピー欄から手動で貼り付けてください。");
    else if (state === "partial") await status(id, "ERR", "一部入力の可能性あり。右側のAIを確認してください。");
    else await status(id, "ERR", "転送先が変わったか、転送結果を確認できませんでした。");
  } catch (error) {
    console.warn("AI Split Workbench:", error);
    await status(id, "ERR", "参照または転送に失敗しました。ページと権限を確認してください。");
  }
}

chrome.action.onClicked.addListener(tab => enqueue(() => bridge(tab)));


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
  if (!Number.isInteger(tab.id) || !parseWebUrl(tab.url)) {
    return { tab, error: "参照元のWebページを先に開いてください。" };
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
  if (!rightKind && !pairedTargetKind(right.url)) return { tab,error:"管理対象外の右タブは保持します。" };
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
    if (ctx.right && close.onSwitch) {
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
    if (close.onClear) {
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

chrome.commands.onCommand.addListener(command => {
  if (Object.hasOwn(OPEN_COMMANDS,command)) return enqueue(() => switchAssistant(OPEN_COMMANDS[command]));
  if (command === "clear_ai_split") return enqueue(clearAssistantSplit);
});
