"use client";

import { useState } from "react";

type PageShareProps = { title: string; description: string; publicUrl: string };

export default function PageShare({ title, description, publicUrl }: PageShareProps) {
  // The canonical public URL is supplied by the page, excluding preview
  // origin, tracking queries and fragment identifiers.
  const url = new URL(publicUrl);
  url.hash = "";
  url.search = "";
  const href = url.href;
  const introduction = title + "\n" + description;
  const copyText = introduction + "\n" + href;
  const xIntent = "https://x.com/intent/tweet?" + new URLSearchParams({ text: introduction, url: href });
  const [message, setMessage] = useState("");
  const [manualText, setManualText] = useState("");

  async function copy(text: string, label: string) {
    setMessage("");
    setManualText("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(text);
      setMessage(label + "をコピーしました。");
    } catch {
      setManualText(text);
      setMessage("自動コピーできませんでした。下のテキストを選択してコピーしてください。");
    }
  }

  async function nativeShare() {
    setMessage("");
    setManualText("");
    const data = { title, text: description, url: href };
    try {
      if (typeof navigator.share !== "function" || (navigator.canShare && !navigator.canShare(data))) {
        setMessage("この端末・ブラウザは端末共有に対応していません。コピーまたはXをご利用ください。");
        return;
      }
      await navigator.share(data);
      setMessage("共有操作が終了しました。");
    } catch (error) {
      setMessage(error instanceof Error && error.name === "AbortError"
        ? "共有をキャンセルしました。"
        : "端末共有を開けませんでした。コピーまたはXをご利用ください。");
    }
  }

  return (
    <section className="page-share" aria-labelledby="page-share-title">
      <h2 id="page-share-title">このページを共有</h2>
      <p>気になる方へ、紹介文やリンクを送れます。自動投稿はしません。</p>
      <div className="share-actions">
        <a href={xIntent} target="_blank" rel="noopener noreferrer">Xの投稿画面を開く ↗</a>
        <button type="button" onClick={nativeShare}>端末の共有機能</button>
        <button type="button" onClick={() => copy(copyText, "紹介文＋URL")}>紹介文＋URLをコピー</button>
        <button type="button" onClick={() => copy(href, "リンク")}>リンクだけコピー</button>
      </div>
      <p className="share-status" role="status" aria-live="polite">{message}</p>
      {manualText && (
        <label className="manual-share">手動コピー用
          <textarea readOnly value={manualText} rows={4} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
      <noscript>JavaScriptが無効です。Xの投稿画面またはブラウザのアドレスを利用してください。</noscript>
    </section>
  );
}
