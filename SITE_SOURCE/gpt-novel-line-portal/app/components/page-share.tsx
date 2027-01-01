"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { makePageShare } from "./share-data";

function currentPageShare() {
  return makePageShare(
    window.location.pathname,
    document.title,
    document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
  );
}

export default function PageShare() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [nativeShare, setNativeShare] = useState(false);
  const [message, setMessage] = useState("");
  const [manualCopy, setManualCopy] = useState("");

  useEffect(() => {
    setReady(true);
    setNativeShare(typeof navigator.share === "function");
    setMessage("");
    setManualCopy("");
  }, [pathname]);

  async function copy(kind: "summary" | "url") {
    const page = currentPageShare();
    const value = kind === "summary" ? page.copyText : page.url;
    setManualCopy("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setMessage(kind === "summary" ? "紹介文とURLをコピーしました。" : "URLをコピーしました。");
    } catch {
      setManualCopy(value);
      setMessage("自動コピーできませんでした。下の内容を選択して手動でコピーしてください。");
    }
  }

  async function share() {
    if (typeof navigator.share !== "function") {
      setMessage("この端末・ブラウザでは端末共有に対応していません。コピーをご利用ください。");
      return;
    }
    setManualCopy("");
    const page = currentPageShare();
    const data = { title: page.title, text: page.description || page.title, url: page.url };
    try {
      if (typeof navigator.canShare === "function" && !navigator.canShare(data)) {
        setMessage("この内容は端末共有に対応していません。コピーをご利用ください。");
        return;
      }
      await navigator.share(data);
      setMessage("端末の共有操作が完了しました。");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setMessage("共有を中止しました。");
      } else {
        setMessage("端末共有を開けませんでした。コピーをご利用ください。");
      }
    }
  }

  return (
    <section className="page-share-panel" aria-label="このページを共有">
      <div className="page-share-heading"><h2>このページを共有</h2><p>気になったページを、そのまま誰かへ。</p></div>
      <div className="page-share-actions">
        <button type="button" disabled={!ready} onClick={() => window.open(currentPageShare().intent, "_blank", "noopener,noreferrer")}>Xで紹介する <span aria-hidden="true">↗</span></button>
        <button type="button" disabled={!ready || !nativeShare} onClick={share}>端末の共有</button>
        <button type="button" disabled={!ready} onClick={() => copy("summary")}>紹介文＋URLをコピー</button>
        <button type="button" disabled={!ready} onClick={() => copy("url")}>リンクのみコピー</button>
      </div>
      <p className="page-share-hint">投稿は自動では行いません。{ready && !nativeShare ? " この環境では端末共有に対応していません。" : ""}</p>
      <p className="page-share-status" role="status">{message}</p>
      {manualCopy ? <textarea className="page-share-manual" aria-label="手動コピー用テキスト" readOnly value={manualCopy} rows={4} onFocus={(event) => event.currentTarget.select()} /> : null}
      <noscript><p>共有ボタンをご利用いただくにはJavaScriptを有効にしてください。</p></noscript>
    </section>
  );
}
