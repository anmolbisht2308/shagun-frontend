"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { downloadCsv, type ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";

/* Small pieces shared by the four dashboard screens (overview, headcount, arrivals & rooms, shagun). */

/** Stat tile: a label and one number. Proportional figures at display size (no tabular-nums). */
export function StatTile({ label, value, sub, tone, className = "" }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "yes"; className?: string }) {
  return (
    <div className={`panel px-4 py-3.5 ${className}`}>
      <p className="text-sm font-medium text-ink-2">{label}</p>
      <p className={`mt-1 text-[1.75rem] font-semibold leading-none tracking-tight ${tone === "yes" ? "text-yes" : "text-ink"}`}>{value}</p>
      {sub ? <p className="mt-1.5 text-xs text-ink-3">{sub}</p> : null}
    </div>
  );
}

/** The "maybe" mark: the maybe token with a 45° hatch, so it never relies on hue alone next to "coming". */
export const MAYBE_FILL = "repeating-linear-gradient(45deg, var(--color-maybe) 0 2.5px, var(--color-maybe-soft) 2.5px 5px)";

export function Swatch({ kind }: { kind: "yes" | "maybe" | "no" | "pending" }) {
  const cls = kind === "yes" ? "bg-yes" : kind === "no" ? "bg-no" : kind === "pending" ? "bg-line-strong" : "";
  return <span aria-hidden className={`inline-block size-2.5 shrink-0 rounded-[3px] ${cls}`} style={kind === "maybe" ? { background: MAYBE_FILL } : undefined} />;
}

/** Legend for the coming / maybe bars (always words, never colour alone). */
export function BarLegend({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2 ${className}`}>
      <span className="inline-flex items-center gap-1.5">
        <Swatch kind="yes" /> Coming
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Swatch kind="maybe" /> Maybe
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className="inline-block h-2.5 w-4 rounded-[3px] bg-sunk ring-1 ring-inset ring-line" /> Invited, not confirmed
      </span>
    </p>
  );
}

/** Thin bar: coming people, then maybe people (2px surface gap), on a track of everyone invited. */
export function HeadcountBar({ yes, maybe, total, label, delay = 0, thick = false }: { yes: number; maybe: number; total: number; label: string; delay?: number; thick?: boolean }) {
  const max = Math.max(total, yes + maybe, 1);
  const pct = (n: number) => `${(n / max) * 100}%`;
  return (
    <div role="img" aria-label={label} title={label} className={`flex w-full gap-[2px] overflow-hidden rounded-full bg-sunk print:border print:border-line-strong ${thick ? "h-3" : "h-2"}`}>
      {yes > 0 && <span className="grow-x block h-full rounded-full bg-yes print:bg-yes" style={{ width: pct(yes), ["--d" as string]: `${delay}ms` }} />}
      {maybe > 0 && <span className="grow-x block h-full rounded-full" style={{ width: pct(maybe), background: MAYBE_FILL, ["--d" as string]: `${delay + 80}ms` }} />}
    </div>
  );
}

/** A section heading with an optional action on the right. */
export function SectionHead({ id, title, sub, action }: { id?: string; title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div>
        <h2 id={id} className="section-title">
          {title}
        </h2>
        {sub ? <p className="mt-0.5 text-sm text-ink-3">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** A small marigold for empty states (self-contained: carries its own gradient). */
export function MarigoldMark({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="-24 -24 48 48" width={size} height={size} aria-hidden>
      <defs>
        <radialGradient id="dash-mg" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffd24a" />
          <stop offset="0.6" stopColor="#f29f05" />
          <stop offset="1" stopColor="#c76a04" />
        </radialGradient>
      </defs>
      <path d="M-3,18 Q-14,22 -20,14 Q-10,12 -3,18Z" fill="#4f7d36" />
      <path d="M3,18 Q14,22 20,14 Q10,12 3,18Z" fill="#3f6b2c" />
      <circle r="15" fill="url(#dash-mg)" />
      <circle r="11.5" fill="none" stroke="#b2490a" strokeOpacity=".45" strokeWidth="2" strokeDasharray="3 4" />
      <circle r="6.5" fill="none" stroke="#b2490a" strokeOpacity=".35" strokeWidth="1.6" strokeDasharray="2 3" />
    </svg>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-card px-5 py-8 text-center">
      <MarigoldMark />
      <p className="mt-3 font-semibold text-ink">{title}</p>
      {children ? <p className="mt-1 max-w-sm text-sm text-ink-2">{children}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function LoadError({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-no/30 bg-no-soft px-4 py-3 text-sm text-ink">
      <span>{message}</span>
      {retry ? (
        <button type="button" className="btn-ghost" onClick={retry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

export function TilesSkeleton({ n = 4 }: { n?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="skeleton h-[5.5rem]" />
      ))}
    </div>
  );
}

/** Downloads one of the API's CSV exports (needs the auth header, so it's a button, not a link). */
export function CsvButton({ weddingId, type, filename, label }: { weddingId: string; type: "headcount" | "arrivals" | "shagun" | "guests"; filename: string; label: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn-ghost print:hidden"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await downloadCsv(`/api/weddings/${weddingId}/export.csv?type=${type}`, filename);
        } catch (e) {
          toast((e as ApiError).message, "error");
        } finally {
          setBusy(false);
        }
      }}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 3v10M6 9l4 4 4-4M4 16h12" />
      </svg>
      {busy ? "Preparing…" : label}
    </button>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-kumkum hover:text-kumkum-deep">
      {children} <span aria-hidden>→</span>
    </Link>
  );
}
