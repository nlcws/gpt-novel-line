"use client";

import { useEffect, useState } from "react";

function shareHref(title: string, url: string) {
  return "https://x.com/intent/tweet?" + new URLSearchParams({ text: title, url }).toString();
}

export default function PageShare({ title, url }: { title: string; url: string }) {
  const canonical = new URL(url);
  canonical.search = "";
  canonical.hash = "";
  const shareUrl = canonical.href;
  const introduction = `${title}\n${shareUrl}`;
  const [nativeAvailable, setNativeAvailable] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [manualText, setManualText] = useState("");

  useEffect(() => {
    setNativeAvailable(typeof navigator.share === "function");
  }, []);

  async function copy(value: string, label: string) {
    setManualText("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setMessage(`${label}をコピーしました。`);
    } catch {
      setMessage("自動コピーできませんでした。下の欄から手動でコピーしてください。");
      setManualText(value);
    }
  }

  async function shareNative() {
    setManualText("");
    setMessage("");
    try {
      if (typeof navigator.share !== "function") {
        setMessage("この端末・ブラウザは端末共有に対応していません。コピーまたはXを利用してください。");
        return;
      }
      await navigator.share({ title, text: title, url: shareUrl });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        setMessage("端末共有をキャンセルしました。");
      } else {
        setMessage("端末共有を開けませんでした。コピーまたはXを利用してください。");
      }
    }
  }

  return (
    <aside className="page-share" aria-label="ページを共有">
      <div className="page-share-heading"><strong>このページを共有</strong><small>公開リンクと紹介文。自動投稿は行いません。</small></div>
      <div className="share-actions">
        <a href={shareHref(title, shareUrl)} target="_blank" rel="noopener noreferrer">Xで共有</a>
        {nativeAvailable === true && <button type="button" onClick={shareNative}>端末で共有</button>}
        <button type="button" onClick={() => copy(introduction, "紹介文＋URL")}>紹介文＋URLをコピー</button>
        <button type="button" onClick={() => copy(shareUrl, "リンク")}>リンクをコピー</button>
      </div>
      {nativeAvailable === false && <small className="share-note">端末共有は、この端末・ブラウザでは利用できません。</small>}
      <p className="share-message" role="status" aria-live="polite">{message}</p>
      {manualText && <label className="share-manual">手動コピー用テキスト<textarea value={manualText} readOnly rows={3} onFocus={(event) => event.currentTarget.select()} /></label>}
      <noscript><small className="share-note">端末共有・自動コピーにはJavaScriptが必要です。公開URL：{shareUrl}</small></noscript>
    </aside>
  );
}
