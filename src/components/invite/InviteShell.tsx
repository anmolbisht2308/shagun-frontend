"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Theme } from "@/lib/api";
import { OrnamentDefs } from "@/components/ui/Ornaments";
import { COPY, themeVars, type Lang } from "./copy";
import { useScrollReveal, visibleReply } from "./hooks";

/* The full-bleed page an invitation sits on: the theme, the EN / हिं switch, and the phone's sticky Reply button. */
export function InviteShell({
  theme,
  lang,
  onLang,
  reply,
  children,
}: {
  theme: Theme;
  lang: Lang;
  onLang: (l: Lang) => void;
  /** Sticky Reply button on phones; scrolls to #reply. Omit to hide it. */
  reply?: { label: string; onClick?: () => void };
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  useScrollReveal(root);
  const [replyInView, setReplyInView] = useState(false);
  const hasReply = !!reply;
  useEffect(() => {
    if (!hasReply) return;
    const target = visibleReply();
    if (!target || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setReplyInView(e.isIntersecting), { rootMargin: "0px 0px -20% 0px" });
    io.observe(target);
    return () => io.disconnect();
  }, [hasReply]);
  const t = COPY[lang];

  return (
    <main
      ref={root}
      data-theme={theme}
      lang={lang === "hi" ? "hi" : "en-IN"}
      style={themeVars(theme)}
      className="relative isolate min-h-dvh overflow-x-clip pb-28 text-(--inv-ink) sm:pb-16"
    >
      <OrnamentDefs />
      {/* printed-card grain: a faint gold dot screen */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(var(--inv-gold)_0.7px,transparent_0.8px)] bg-size-[20px_20px] opacity-[0.16]" />

      <div role="group" aria-label={t.langLabel} className="fixed right-3 top-3 z-40 flex rounded-full bg-(--inv-card) p-1 text-(--c-ink) shadow-[0_2px_10px_rgb(0_0_0/0.18)] ring-1 ring-(--inv-gold)/60">
        {(["en", "hi"] as const).map((l) => (
          <button
            key={l}
            type="button"
            lang={l === "hi" ? "hi" : "en"}
            aria-pressed={lang === l}
            onClick={() => onLang(l)}
            className="min-h-10 min-w-11 rounded-full px-3 text-sm font-semibold transition-colors aria-pressed:bg-(--c-accent) aria-pressed:text-(--c-on-accent)"
          >
            {l === "en" ? "EN" : "हिं"}
          </button>
        ))}
      </div>

      {children}

      {reply && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 bg-linear-to-t from-(--inv-bg) from-55% to-transparent px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-6 transition-[opacity,translate] duration-300 sm:hidden ${replyInView ? "pointer-events-none translate-y-4 opacity-0" : ""}`}
          aria-hidden={replyInView}
        >
          <a
            href="#reply"
            tabIndex={replyInView ? -1 : 0}
            onClick={(e) => {
              const el = visibleReply();
              if (!el) return;
              e.preventDefault();
              el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
              reply.onClick?.();
            }}
            className="flex min-h-13 w-full items-center justify-center rounded-full bg-(--inv-accent) text-base font-semibold text-(--inv-on-accent) shadow-[0_8px_24px_-8px_rgb(0_0_0/0.45)]"
          >
            {reply.label}
          </a>
        </div>
      )}
    </main>
  );
}
