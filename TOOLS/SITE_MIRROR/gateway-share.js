/* All shares target the exact canonical gateway. Never post on the user's behalf. */
(function () {
  "use strict";
  const panel = document.getElementById("gateway-share");
  if (!panel) return;
  const { title, url } = panel.dataset;
  const native = panel.querySelector('[data-share="native"]');
  const intro = panel.querySelector('[data-share="intro"]');
  const link = panel.querySelector('[data-share="link"]');
  const notice = document.getElementById("share-notice");
  const manual = document.getElementById("share-manual");
  const nav = document.querySelector(".mobile-nav");
  function clear() { notice.textContent = ""; manual.hidden = true; manual.value = ""; }
  async function copy(linkOnly) {
    clear();
    const text = linkOnly ? url : title + "\n" + url;
    try {
      if (!navigator.clipboard?.writeText) throw Error("clipboard");
      await navigator.clipboard.writeText(text);
      notice.textContent = linkOnly ? "リンクをコピーしました。" : "紹介文とリンクをコピーしました。";
    } catch (_) {
      manual.value = text;
      manual.hidden = false;
      notice.textContent = "自動コピーできませんでした。下の文字を選択してコピーしてください。";
      manual.focus();
      manual.select();
    }
  }
  intro.disabled = link.disabled = false;
  intro.addEventListener("click", () => copy(false));
  link.addEventListener("click", () => copy(true));
  manual.addEventListener("focus", () => manual.select());
  if (typeof navigator.share === "function") {
    native.disabled = false;
    native.textContent = "端末で共有";
    native.addEventListener("click", async () => {
      clear();
      try { await navigator.share({title, text: title, url}); }
      catch (e) { if (e?.name !== "AbortError") notice.textContent = "端末共有が使えませんでした。コピーをお使いください。"; }
    });
  }
  panel.addEventListener("toggle", () => { if (panel.open && nav) nav.open = false; });
  nav?.addEventListener("toggle", () => { if (nav.open) panel.open = false; });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const item of [panel, nav]) if (item?.open) {
      item.open = false;
      item.querySelector("summary").focus();
    }
  });
})();
