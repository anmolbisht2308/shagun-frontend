"use client";

import { useState } from "react";
import { EventMark, Ganesh, Toran } from "@/components/ui/Ornaments";

type Theme = "genda" | "rani" | "neel" | "mehendi";
const THEMES: { id: Theme; name: string; swatch: [string, string] }[] = [
  { id: "genda", name: "Genda", swatch: ["#fdf3e4", "#b0175f"] },
  { id: "rani", name: "Rani", swatch: ["#6e0d36", "#f6d77e"] },
  { id: "neel", name: "Neel", swatch: ["#141d4a", "#f2c14e"] },
  { id: "mehendi", name: "Mehendi", swatch: ["#2c4320", "#f5c518"] },
];

const EVENTS = [
  { kind: "mehendi", title: "Mehendi", when: "Fri 12 Feb · 4:00 pm", where: "At home, Model Town" },
  { kind: "sangeet", title: "Sangeet", when: "Sat 13 Feb · 7:00 pm", where: "The Krati Resort" },
  { kind: "wedding", title: "Wedding", when: "Sun 14 Feb · 8:00 pm", where: "The Krati Resort" },
  { kind: "reception", title: "Reception", when: "Tue 16 Feb · 7:30 pm", where: "Hotel Clarks Inn" },
];

/**
 * The hero's invitation: Aditi & Rohan's card as a guest sees it after tapping the link in WhatsApp,
 * inside a phone frame. Built from the same ornaments and --inv-* theme variables as the real card.
 * The toran sways and the lines rise in once; both stop under reduced motion (globals.css).
 */
export function PhoneInvite() {
  const [theme, setTheme] = useState<Theme>("genda");
  return (
    <figure className="flex flex-col items-center">
      <div className="relative isolate w-[min(100%,19rem)] rounded-[2.6rem] bg-[#1f1a17] p-[9px] shadow-[0_2px_4px_rgb(31_26_23/0.12),0_30px_60px_-24px_rgb(74_15_28/0.45)]">
        <div className="absolute left-1/2 top-[15px] z-20 h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-[#1f1a17]" aria-hidden />
        <div data-theme={theme} className="relative h-[37rem] overflow-hidden rounded-[2.1rem] transition-colors duration-500" aria-label="Sample invitation: Aditi and Rohan, Sunday 14 February 2027, Bareilly" role="img">
          {/* WhatsApp's in-app browser bar */}
          <div className="relative z-10 flex items-center gap-2 border-b border-black/10 bg-[#f7f5f2] px-4 pb-2 pt-9 text-[#1f1a17]">
            <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <div className="min-w-0 flex-1 text-center leading-tight">
              <p className="truncate text-[11px] font-semibold">Aditi weds Rohan</p>
              <p className="flex items-center justify-center gap-1 text-[9.5px] text-[#6f665d]">
                <svg viewBox="0 0 10 12" width="7" height="8" aria-hidden>
                  <path d="M2 5V3.5a3 3 0 016 0V5M1 5h8v6H1z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                Your personal invitation
              </p>
            </div>
            <span className="text-[13px] leading-none tracking-tighter">···</span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-[3.6rem] z-10 overflow-hidden">
            <Toran seed={5} className="-ml-[30%] block h-auto w-[160%] max-w-none" />
          </div>

          <div className="px-5 pt-[5.2rem] text-center">
            <div className="rise flex flex-col items-center" style={{ ["--d" as string]: "150ms" }}>
              <Ganesh className="h-9 w-9" color="var(--inv-accent)" />
              <p lang="hi" className="mt-1 font-serif text-[11px] text-[var(--inv-ink-2)]">
                ॥ श्री गणेशाय नमः ॥
              </p>
            </div>
            <p className="rise mx-auto mt-3 max-w-[15rem] font-serif text-[11.5px] italic leading-snug text-[var(--inv-ink-2)]" style={{ ["--d" as string]: "300ms" }}>
              With the blessings of our elders, the Saxena family invites you to the wedding of
            </p>
            <div className="rise mt-2" style={{ ["--d" as string]: "450ms" }}>
              <p className="font-display text-[2.35rem] leading-[1.05] text-[var(--inv-accent)]">
                Aditi <span className="text-[1.5rem] text-[var(--inv-gold)]">&amp;</span> Rohan
              </p>
              <p lang="hi" className="mt-1 font-serif text-[13px] text-[var(--inv-ink-2)]">
                अदिति संग रोहन
              </p>
            </div>
            <div className="rise mx-auto my-3 flex max-w-[12rem] items-center gap-2" style={{ ["--d" as string]: "600ms" }} aria-hidden>
              <span className="h-px flex-1 bg-[var(--inv-gold)]" />
              <span className="size-1.5 rotate-45 bg-[var(--inv-gold)]" />
              <span className="h-px flex-1 bg-[var(--inv-gold)]" />
            </div>
            <p className="rise text-[12.5px] font-semibold" style={{ ["--d" as string]: "650ms" }}>
              Sunday, 14 February 2027 · Bareilly
            </p>
            <p className="rise mt-1 text-[11.5px] text-[var(--inv-ink-2)]" style={{ ["--d" as string]: "700ms" }}>
              Dear Gupta family, we have kept 4 places for you.
            </p>

            <ul className="mt-4 space-y-2 text-left">
              {EVENTS.map((e, i) => (
                <li key={e.kind} className="rise flex items-center gap-3 rounded-xl px-2.5 py-2" style={{ ["--d" as string]: `${850 + i * 120}ms`, background: "var(--inv-soft)" }}>
                  <EventMark kind={e.kind} size={34} />
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[13px] font-semibold">{e.title}</span>
                    <span className="block truncate text-[11px] text-[var(--inv-ink-2)]">
                      {e.when} · {e.where}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="rise mt-4 rounded-full py-2.5 text-[13px] font-semibold" style={{ ["--d" as string]: "1400ms", background: "var(--inv-accent)", color: "var(--inv-on-accent)" }}>
              Will you come? Reply here
            </p>
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16" style={{ background: "linear-gradient(to bottom, transparent, var(--inv-bg))" }} />
        </div>
      </div>

      <figcaption className="mt-5 flex flex-col items-center gap-2">
        <span className="text-xs text-ink-3">Four themes. Tap to try:</span>
        <span className="flex flex-wrap justify-center gap-1" role="group" aria-label="Invitation theme">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={theme === t.id}
              onClick={() => setTheme(t.id)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-card py-1 pl-1.5 pr-2.5 text-[13px] sm:pr-3 sm:text-sm font-medium text-ink-2 transition-colors hover:border-line-strong aria-pressed:border-ink aria-pressed:text-ink"
            >
              <span aria-hidden className="relative size-5 overflow-hidden sm:size-6 rounded-full border border-black/10" style={{ background: t.swatch[0] }}>
                <span className="absolute inset-[30%] rounded-full" style={{ background: t.swatch[1] }} />
              </span>
              {t.name}
            </button>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
