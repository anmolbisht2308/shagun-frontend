"use client";

import type { Theme } from "@/lib/api";
import { Ganesh, Toran } from "@/components/ui/Ornaments";
import { THEME_INFO } from "./kinds";

/** A small live card in one of the four invitation themes, with the couple's own names. Needs OrnamentDefs on the page. */
export function ThemeCard({ theme, bride, groom, line }: { theme: Theme; bride: string; groom: string; line?: string }) {
  return (
    <div data-theme={theme} className="relative overflow-hidden rounded-md" style={{ boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--inv-gold) 55%, transparent)" }}>
      <Toran className="pointer-events-none block h-7 w-full" seed={theme.length + 2} />
      <div className="px-2 pb-3 pt-0.5 text-center">
        <Ganesh className="mx-auto h-5 w-5" color="var(--inv-gold)" />
        <p className="mt-1 truncate font-display text-[1.05rem] leading-tight" style={{ color: "var(--inv-ink)" }}>
          {bride || "Aditi"}
        </p>
        <p className="font-serif text-xs leading-none" style={{ color: "var(--inv-gold)" }}>
          &amp;
        </p>
        <p className="truncate font-display text-[1.05rem] leading-tight" style={{ color: "var(--inv-ink)" }}>
          {groom || "Rohan"}
        </p>
        <p className="mt-1.5 truncate text-[0.7rem]" style={{ color: "var(--inv-ink-2)" }}>
          {line ?? "request the pleasure of your company"}
        </p>
        <span className="mt-2 inline-block rounded-sm px-2 py-0.5 text-[0.65rem] font-semibold" style={{ background: "var(--inv-accent)", color: "var(--inv-on-accent)" }}>
          RSVP
        </span>
      </div>
    </div>
  );
}

/** Four themes as a radio group of live previews. */
export function ThemePicker({ value, onChange, bride, groom, line, name = "theme" }: { value: Theme; onChange: (t: Theme) => void; bride: string; groom: string; line?: string; name?: string }) {
  return (
    <div role="radiogroup" aria-label="Invitation theme" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {THEME_INFO.map((t) => {
        const on = value === t.value;
        return (
          <label key={t.value} className={`block cursor-pointer rounded-lg border-2 bg-card p-1.5 transition-colors ${on ? "border-kumkum" : "border-transparent hover:border-line-strong"}`}>
            <input type="radio" name={name} value={t.value} checked={on} onChange={() => onChange(t.value)} aria-label={`${t.name}: ${t.note}`} className="peer sr-only" />
            <span className="block rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-kumkum">
              <ThemeCard theme={t.value} bride={bride} groom={groom} line={line} />
            </span>
            <span className="mt-2 flex items-center justify-between gap-2 px-1 pb-0.5">
              <span>
                <span className="block text-sm font-semibold text-ink">{t.name}</span>
                <span className="block text-xs text-ink-3">{t.note}</span>
              </span>
              <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-kumkum bg-kumkum" : "border-line-strong"}`}>
                {on && <span className="size-2 rounded-full bg-white" />}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** A thin strip of a theme's colours (for wedding cards). */
export function ThemeSwatch({ theme }: { theme: Theme }) {
  return (
    <span data-theme={theme} className="inline-flex h-4 w-12 shrink-0 overflow-hidden rounded-sm" style={{ boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }} aria-hidden>
      <span className="flex-[2]" style={{ background: "var(--inv-bg)" }} />
      <span className="flex-1" style={{ background: "var(--inv-accent)" }} />
      <span className="flex-1" style={{ background: "var(--inv-gold)" }} />
    </span>
  );
}
