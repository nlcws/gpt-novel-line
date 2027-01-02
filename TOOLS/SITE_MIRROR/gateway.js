/* On demand. Never guess success from an opaque response. A plain href is the
   independent local destination when JavaScript is disabled or blocked. */
(function () {
  "use strict";
  let active = null;
  const status = document.getElementById("route-status");
  async function open(card) {
    if (active) { active.controller.abort(); active.card.removeAttribute("aria-busy"); }
    const controller = new AbortController();
    const current = { card, controller };
    active = current;
    card.setAttribute("aria-busy", "true");
    status.textContent = "接続確認中…";
    const primary = new URL(card.dataset.primary);
    const probe = new URL(primary);
    probe.searchParams.set("__nlc_probe", "1");
    const timer = setTimeout(() => controller.abort(), 3500);
    let target = card.href;
    try {
      const response = await fetch(probe, {method:"HEAD", mode:"cors", credentials:"omit", redirect:"error", cache:"no-store", signal:controller.signal});
      if (response.status === 200 && response.headers.get("X-NLC-Public-Page") === "ready") target = primary.href;
    } catch (_) { /* blocked, unavailable or timed out -> local destination */ }
    finally { clearTimeout(timer); }
    if (active !== current) return;
    card.removeAttribute("aria-busy");
    status.textContent = "";
    active = null;
    window.location.assign(target);
  }
  for (const card of document.querySelectorAll("a[data-primary]")) {
    card.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(card);
    });
  }
})();
