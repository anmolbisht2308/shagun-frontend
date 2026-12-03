"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * A modal panel: a bottom sheet on phones, a drawer from the right on bigger screens.
 * Native <dialog> so focus is trapped and Esc closes it.
 */
export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const width = size === "sm" ? "sm:w-[26rem]" : size === "lg" ? "sm:w-[44rem]" : "sm:w-[32rem]";
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-xl bg-card p-0 text-ink shadow-pop backdrop:bg-ink/40 open:flex [&:not([open])]:hidden sm:inset-y-0 sm:left-auto sm:right-0 sm:h-dvh sm:max-h-none sm:rounded-none sm:rounded-l-xl ${width}`}
    >
      {open && (
        <>
          <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-6 sm:py-4">
            <div>
              <h2 id={titleId} className="section-title">
                {title}
              </h2>
              {subtitle && <div className="mt-0.5 text-sm text-ink-3">{subtitle}</div>}
            </div>
            <button type="button" onClick={onClose} className="btn-quiet -mr-2 h-10 w-10 px-0" aria-label="Close">
              <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-paper px-4 py-3 sm:px-6">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

/** Small checkbox list of the wedding's functions with an "All" toggle. */
export function EventPicker({ events, value, onChange, idPrefix }: { events: { key: string; title: string }[]; value: string[]; onChange: (v: string[]) => void; idPrefix: string }) {
  const all = events.length > 0 && events.every((e) => value.includes(e.key));
  return (
    <fieldset>
      <legend className="label flex w-full items-center justify-between">
        <span>Invited to</span>
        <button type="button" className="text-sm font-semibold text-kumkum hover:underline" onClick={() => onChange(all ? [] : events.map((e) => e.key))}>
          {all ? "Clear all" : "All functions"}
        </button>
      </legend>
      <div className="grid grid-cols-2 gap-2">
        {events.map((e) => {
          const on = value.includes(e.key);
          return (
            <label key={e.key} htmlFor={`${idPrefix}-${e.key}`} className={`flex min-h-11 items-center gap-2.5 rounded-md border px-3 text-sm ${on ? "border-ink bg-sunk font-medium" : "border-line-strong bg-card"}`}>
              <input
                id={`${idPrefix}-${e.key}`}
                type="checkbox"
                className="h-4 w-4 accent-[#b0175f]"
                checked={on}
                onChange={() => onChange(on ? value.filter((k) => k !== e.key) : events.filter((x) => x.key === e.key || value.includes(x.key)).map((x) => x.key))}
              />
              {e.title}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Bride / Groom / Both segmented control. */
export function SidePicker({ value, onChange, label = "Side" }: { value: string; onChange: (v: "bride" | "groom" | "both") => void; label?: string }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="segmented" role="group" aria-label={label}>
        {(["bride", "groom", "both"] as const).map((s) => (
          <button key={s} type="button" className="seg min-h-10 px-4" aria-pressed={value === s} onClick={() => onChange(s)}>
            {s === "bride" ? "Bride's side" : s === "groom" ? "Groom's side" : "Both"}
          </button>
        ))}
      </div>
    </div>
  );
}

/** − 3 + number stepper for "up to N people". */
export function Stepper({ id, value, onChange, min = 1, max = 50 }: { id: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-md border border-line-strong bg-card">
      <button type="button" className="h-11 w-11 text-lg font-semibold text-ink-2 hover:bg-sunk disabled:opacity-40" aria-label="One fewer" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
        className="num h-11 w-14 border-x border-line bg-transparent text-center font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" className="h-11 w-11 text-lg font-semibold text-ink-2 hover:bg-sunk disabled:opacity-40" aria-label="One more" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  );
}
