"use client";

import { useState } from "react";

/** Shows a one-time recovery code and won't let the person go on until they say they've saved it. */
export function RecoveryCode({ code, onContinue, cta }: { code: string; onContinue: () => void; cta: string }) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div>
      <p className="eyebrow">Your recovery code</p>
      <div className="mt-2 rounded-lg border border-dashed border-gold bg-gold-soft px-4 py-5 text-center">
        <p className="num select-all break-all font-mono text-[1.6rem] font-semibold leading-tight tracking-[0.08em] text-ink sm:text-[1.9rem]">
          {code}
        </p>
        <button type="button" onClick={copy} className="btn-ghost mt-4">
          {copied ? "Copied" : "Copy code"}
        </button>
        <p aria-live="polite" className="sr-only">
          {copied ? "Recovery code copied" : ""}
        </p>
      </div>
      <p className="mt-4 text-ink-2">
        <strong className="text-ink">Save this somewhere safe — it&apos;s the only way back in if you forget your password.</strong> Write it in your diary or keep a screenshot. Shagun can&apos;t
        send it to you again, and each code works once.
      </p>
      <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-line bg-sunk px-3 py-2">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="size-5 shrink-0 accent-kumkum" />
        <span className="font-medium">I&apos;ve saved it</span>
      </label>
      <button type="button" disabled={!saved} onClick={onContinue} className="btn-kumkum mt-5 w-full min-h-12 text-base">
        {cta}
      </button>
    </div>
  );
}
