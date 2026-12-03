"use client";

import type { ReactNode } from "react";
import type { Copy, Status } from "./copy";

/* Small, big-thumbed controls for the reply form. Sized for a cheap Android in a grandparent's hand:
   48px targets, words on every choice (never colour alone), one decision per row. */

const STATUS_STYLE: Record<Status, { on: string; soft: string }> = {
  yes: { on: "bg-yes text-white border-yes", soft: "bg-yes-soft text-yes" },
  maybe: { on: "bg-maybe text-white border-maybe", soft: "bg-maybe-soft text-maybe" },
  no: { on: "bg-no text-white border-no", soft: "bg-no-soft text-no" },
};

export function StatusBadge({ status, count, t }: { status: Status; count?: number; t: Copy }) {
  const label = status === "yes" ? t.youYes : status === "maybe" ? t.youMaybe : t.youNo;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${STATUS_STYLE[status].soft}`}>
      <StatusIcon status={status} />
      {label}
      {status !== "no" && count ? <span className="num font-medium">· {t.peopleCount(count)}</span> : null}
    </span>
  );
}

function StatusIcon({ status }: { status: Status }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {status === "yes" ? <path d="m3 8.5 3.2 3L13 4.5" /> : status === "no" ? <path d="m4 4 8 8M12 4l-8 8" /> : <path d="M5.5 6a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.8.6-.8 1.1V10M8 12.6v.1" />}
    </svg>
  );
}

export function StatusPicker({ value, onChange, t, label, invalid }: { value?: Status; onChange: (s: Status) => void; t: Copy; label: string; invalid?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} aria-invalid={invalid || undefined} className="grid grid-cols-3 gap-2">
      {(["yes", "maybe", "no"] as const).map((s) => {
        const on = value === s;
        return (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(s)}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 px-1 text-[0.95rem] font-semibold leading-tight transition-colors ${
              on ? STATUS_STYLE[s].on : `bg-white text-(--c-ink) ${invalid ? "border-no/70" : "border-(--c-line)"} hover:border-(--c-ink-2)`
            }`}
          >
            {on && <StatusIcon status={s} />}
            <span className="text-center">{s === "yes" ? t.yes : s === "maybe" ? t.maybe : t.no}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Stepper({ value, min = 1, max, onChange, label, hint, t, id }: { value: number; min?: number; max: number; onChange: (n: number) => void; label: string; hint?: string; t: Copy; id: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div>
        <p id={`${id}-l`} className="font-semibold">
          {label}
        </p>
        {hint && <p className="text-sm text-(--c-ink-2)">{hint}</p>}
      </div>
      <div role="group" aria-labelledby={`${id}-l`} className="flex items-center rounded-full border-2 border-(--c-line) bg-white">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={t.less} className="grid size-12 place-items-center rounded-full text-2xl font-semibold text-(--c-ink) disabled:opacity-30">
          −
        </button>
        <output aria-live="polite" className="num min-w-10 text-center font-display text-2xl text-(--c-ink)">
          {value}
        </output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={t.more} className="grid size-12 place-items-center rounded-full text-2xl font-semibold text-(--c-ink) disabled:opacity-30">
          +
        </button>
      </div>
    </div>
  );
}

/** A row of big pill choices (diet, travel mode, yes/no). */
export function Choices<T extends string>({ options, value, onChange, label, cols }: { options: { value: T; label: string }[]; value?: T; onChange: (v: T) => void; label: string; cols?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cols ?? "flex flex-wrap gap-2"}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`min-h-12 rounded-full border-2 px-4 text-[0.95rem] font-semibold transition-colors ${
              on ? "border-(--c-accent) bg-(--c-accent) text-(--c-on-accent)" : "border-(--c-line) bg-white text-(--c-ink) hover:border-(--c-ink-2)"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Q({ title, children, hint }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-(--c-line) pt-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-3 w-full text-[1.05rem] font-semibold">{title}</legend>
      {hint && <p className="-mt-2 mb-3 clear-both text-sm text-(--c-ink-2)">{hint}</p>}
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}
