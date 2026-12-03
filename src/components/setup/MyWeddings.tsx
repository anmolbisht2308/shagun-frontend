"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/Auth";
import { Marigold, OrnamentDefs } from "@/components/ui/Ornaments";
import { api, ApiError, type WeddingListItem } from "@/lib/api";
import { coupleName, dateLong, plural } from "@/lib/format";
import { THEME_INFO } from "./kinds";
import { ThemeSwatch } from "./ThemePicker";

const DAY = 86_400_000;

function countdown(first: string | undefined, now: number) {
  if (!first) return { text: "Dates not set yet", tone: "text-ink-3" };
  const ist = (t: number) => Math.floor((t + 330 * 60_000) / DAY); // whole days in IST
  const d = ist(new Date(first).getTime()) - ist(now);
  if (d > 1) return { text: `${d.toLocaleString("en-IN")} days to go`, tone: "text-kumkum" };
  if (d === 1) return { text: "Tomorrow", tone: "text-kumkum" };
  if (d === 0) return { text: "Today", tone: "text-kumkum" };
  return { text: "Celebrated", tone: "text-ink-3" };
}

function MarigoldCluster() {
  return (
    <svg viewBox="0 0 120 56" className="mx-auto h-14 w-32" aria-hidden>
      <Marigold x={30} y={30} r={16} />
      <Marigold x={60} y={24} r={20} grad="mgY" />
      <Marigold x={90} y={30} r={16} grad="mgR" />
    </svg>
  );
}

export function MyWeddings() {
  const { user } = useAuth();
  const [items, setItems] = useState<WeddingListItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    api<{ items: WeddingListItem[] }>("/api/weddings").then(
      (r) => live && setItems(r.items),
      (e: ApiError) => live && setError(e.message)
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  const first = user?.name?.split(" ")[0];
  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      <OrnamentDefs />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{first ? `Namaste, ${first}` : "Namaste"}</p>
          <h1 className="page-title mt-1">My weddings</h1>
        </div>
        {items && items.length > 0 && (
          <Link href="/app/new" className="btn-kumkum">
            <span aria-hidden className="text-lg leading-none">+</span> New wedding
          </Link>
        )}
      </div>

      <div aria-live="polite" aria-busy={!items && !error}>
        {error ? (
          <div className="panel mt-6 p-6 text-center">
            <p className="font-semibold">Couldn&apos;t load your weddings</p>
            <p className="mt-1 text-ink-2">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setAttempt((a) => a + 1);
              }}
              className="btn-ghost mt-4"
            >
              Try again
            </button>
          </div>
        ) : !items ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1].map((i) => (
              <div key={i} className="panel p-5">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton mt-3 h-7 w-52" />
                <div className="skeleton mt-6 h-12" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rise mt-6 rounded-xl border border-line bg-card px-5 py-10 text-center sm:px-10 sm:py-14">
            <MarigoldCluster />
            <h2 className="mt-4 font-display text-2xl text-ink sm:text-[1.7rem]">Let&apos;s begin with the couple</h2>
            <p className="mx-auto mt-2 max-w-md text-ink-2">
              Tell us the bride and groom&apos;s names and the wedding date. It takes a minute. You can add the mehendi, haldi, sangeet and the rest right after, then
              your guest list.
            </p>
            <Link href="/app/new" className="btn-kumkum mt-6 min-h-12 px-6 text-base">
              Set up your wedding
            </Link>
            <ol className="mx-auto mt-8 grid max-w-xl gap-3 text-left text-sm text-ink-2 sm:grid-cols-3">
              {["Names, date and the look of the card", "Each function, with time and venue", "Guests, then send on WhatsApp"].map((s, i) => (
                <li key={s} className="flex gap-2.5 rounded-md bg-sunk px-3 py-2.5">
                  <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-card text-xs font-bold text-ink">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((w, i) => {
              const dates = w.events.map((e) => e.startsAt).sort();
              const c = countdown(dates[0], now);
              const pct = w.guests ? Math.round((w.replied / w.guests) * 100) : 0;
              return (
                <li key={w._id} className="rise" style={{ ["--d" as string]: `${i * 60}ms` }}>
                  <Link href={`/app/w/${w._id}`} className="panel group flex h-full flex-col p-5 transition-shadow hover:shadow-pop">
                    <div className="flex items-center justify-between gap-3">
                      <p className={`text-sm font-semibold ${c.tone}`}>{c.text}</p>
                      <span className="flex items-center gap-2 text-xs text-ink-3">
                        {THEME_INFO.find((t) => t.value === w.theme)?.name}
                        <ThemeSwatch theme={w.theme} />
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-[1.6rem] leading-tight text-ink group-hover:text-kumkum">{coupleName(w)}</h2>
                    <p className="mt-1 text-sm text-ink-2">{dates[0] ? dateLong(dates[0]) : "Add the functions to set the dates"}</p>
                    <div className="mt-auto pt-5">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span>
                          <strong className="num text-lg text-ink">{w.guests.toLocaleString("en-IN")}</strong> <span className="text-ink-2">{w.guests === 1 ? "invitation" : "invitations"}</span>
                        </span>
                        <span className="text-ink-2">
                          <strong className="num text-ink">{w.replied.toLocaleString("en-IN")}</strong> replied
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunk" aria-hidden>
                        <div className="grow-x h-full rounded-full bg-yes" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-ink-3">
                        {w.events.length ? plural(w.events.length, "function") : "No functions yet"}
                        {w.plan === "plus" ? " · Shagun Plus" : ""}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href="/app/new" className="flex h-full min-h-40 flex-col items-center justify-center rounded-lg border-2 border-dashed border-line-strong p-5 text-center text-ink-2 transition-colors hover:border-kumkum hover:text-ink">
                <span aria-hidden className="text-3xl leading-none text-kumkum">+</span>
                <span className="mt-2 font-semibold">Another wedding in the family</span>
                <span className="mt-0.5 text-sm">A cousin&apos;s, or a sibling&apos;s next year</span>
              </Link>
            </li>
          </ul>
        )}
      </div>
    </main>
  );
}
