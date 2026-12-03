"use client";

import { useState, type InputHTMLAttributes } from "react";

/** Indian mobile number with a fixed +91 in front. */
export function PhoneInput({ id, value, onChange, invalid, ...rest }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "id">) {
  return (
    <div className={`flex min-h-11 w-full items-stretch overflow-hidden rounded-md border bg-card focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(176_23_95/0.18)] ${invalid ? "border-no" : "border-line-strong"}`}>
      <span className="flex items-center border-r border-line bg-sunk px-3 text-ink-2 num" aria-hidden>
        +91
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="98765 43210"
        maxLength={14}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d\s+-]/g, ""))}
        aria-invalid={invalid || undefined}
        className="num w-full min-w-0 bg-transparent px-3 py-2 text-ink outline-none placeholder:text-ink-3 focus-visible:shadow-none"
        {...rest}
      />
    </div>
  );
}

/** Password with a show/hide switch (people type these on phones). */
export function PasswordInput({ id, value, onChange, autoComplete = "current-password", invalid, ...rest }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean } & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "id">) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        className={`field pr-16 ${invalid ? "border-no" : ""}`}
        {...rest}
      />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex min-w-14 items-center justify-center rounded-r-md px-3 text-sm font-semibold text-ink-2 hover:text-ink">
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export function FieldError({ id, children }: { id?: string; children?: string | null }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-no">
      {children}
    </p>
  );
}

/** A labelled on/off switch with a line of explanation. */
export function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div>
        <label htmlFor={id} className="text-[0.95rem] font-semibold text-ink">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-0.5 text-sm text-ink-2">
            {hint}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 ${checked ? "bg-kumkum" : "bg-line-strong"}`}
      >
        <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform duration-150 ${checked ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </div>
  );
}
