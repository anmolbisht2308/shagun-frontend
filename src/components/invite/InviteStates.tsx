"use client";

import type { Theme } from "@/lib/api";
import { Diya, OrnamentDefs, Toran } from "@/components/ui/Ornaments";
import { COPY, themeVars } from "./copy";

/* Loading, broken-link and offline states, in the invitation's own colours. Both languages at once, since we
   can't know the family's choice before the invitation loads. */

export function InviteSkeleton({ theme = "genda" }: { theme?: Theme }) {
  return (
    <main data-theme={theme} style={themeVars(theme)} className="min-h-dvh overflow-x-clip" aria-busy="true">
      <OrnamentDefs />
      <Toran className="block h-[112px] w-full sm:h-[150px] lg:h-[clamp(190px,18.5vw,240px)]" />
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 pt-10 motion-safe:animate-pulse">
        <div className="size-16 rounded-full bg-(--inv-soft)" />
        <div className="h-4 w-40 rounded-full bg-(--inv-soft)" />
        <div className="mt-4 h-3 w-full rounded-full bg-(--inv-soft)" />
        <div className="h-3 w-5/6 rounded-full bg-(--inv-soft)" />
        <div className="mt-6 h-14 w-48 rounded-xl bg-(--inv-soft)" />
        <div className="h-6 w-10 rounded-full bg-(--inv-soft)" />
        <div className="h-14 w-48 rounded-xl bg-(--inv-soft)" />
      </div>
      <p role="status" className="mt-10 text-center text-(--inv-ink-2)">
        {COPY.en.loading}
        <span lang="hi" className="mt-1 block font-serif">
          {COPY.hi.loading}
        </span>
      </p>
    </main>
  );
}

export function InviteMissing({ theme = "genda", kind = "missing", onRetry }: { theme?: Theme; kind?: "missing" | "down"; onRetry?: () => void }) {
  const en = COPY.en;
  const hi = COPY.hi;
  const title = kind === "missing" ? [en.missingTitle, hi.missingTitle] : [en.downTitle, hi.downTitle];
  const body = kind === "missing" ? [en.missingBody, hi.missingBody] : [en.downBody, hi.downBody];
  return (
    <main data-theme={theme} style={themeVars(theme)} className="min-h-dvh overflow-x-clip pb-16">
      <OrnamentDefs />
      <Toran className="block h-[104px] w-full sm:h-[150px]" />
      <div className="mx-auto mt-8 max-w-md px-4">
        <div className="rounded-[1.75rem] border border-(--inv-gold)/70 bg-(--inv-card) px-6 py-8 text-center text-(--c-ink) shadow-[0_18px_50px_-24px_rgb(0_0_0/0.5)]">
          <Diya className="mx-auto h-24 w-24" />
          <h1 className="mt-2 font-display text-[1.7rem] leading-tight">{title[0]}</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed text-(--c-ink-2)">{body[0]}</p>
          <hr className="mx-auto my-5 w-16 border-(--c-line)" />
          <p lang="hi" className="font-serif text-xl leading-snug">
            {title[1]}
          </p>
          <p lang="hi" className="mt-2 leading-relaxed text-(--c-ink-2)">
            {body[1]}
          </p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="mt-6 min-h-12 w-full rounded-full bg-(--c-accent) px-6 font-semibold text-(--c-on-accent)">
              {en.tryAgain} · <span lang="hi">{hi.tryAgain}</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
