"use client";

import { useState, type ReactNode } from "react";
import type { Rsvp, WEvent } from "@/lib/api";
import { dateLong, when } from "@/lib/format";
import { inviteUrl } from "@/lib/site";
import { useToast } from "@/components/Toast";
import { Diya, Marigold } from "@/components/ui/Ornaments";
import { COPY, coupleLine, eventTitle, type Copy, type Lang, type PublicWedding } from "./copy";
import { buildIcs, downloadIcs } from "./ics";
import { RV } from "./hooks";
import { StatusBadge } from "./RsvpBits";

/** The reply panel: a light insert card sitting on the invitation. */
export function ReplySection({ title, sub, children, ornament = true }: { title?: string; sub?: string; children: ReactNode; ornament?: boolean }) {
  return (
    <section id="reply" aria-labelledby="reply-title" className="mx-auto mt-14 max-w-2xl scroll-mt-16 px-3 sm:px-6">
      <div data-rv className={`relative rounded-[1.75rem] border border-(--inv-gold)/70 bg-(--inv-card) p-5 text-(--c-ink) shadow-[0_18px_50px_-24px_rgb(0_0_0/0.55)] sm:p-8 ${RV}`}>
        <div aria-hidden className="pointer-events-none absolute inset-1.5 rounded-[1.45rem] border border-(--c-line)" />
        <div className="relative">
          {title && (
            <div className="mb-6 text-center">
              {ornament && (
                <svg viewBox="-60 -20 120 40" aria-hidden className="mx-auto mb-2 h-8 w-24">
                  <Marigold x={-34} y={0} r={11} grad="mgY" />
                  <Marigold x={0} y={0} r={15} />
                  <Marigold x={34} y={0} r={11} grad="mgY" />
                </svg>
              )}
              <h2 id="reply-title" className="font-display text-3xl leading-tight sm:text-4xl">
                {title}
              </h2>
              {sub && <p className="mx-auto mt-2 max-w-md text-(--c-ink-2)">{sub}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

export function ReplySummary({ rsvp, events, lang, onChange, showDate = true }: { rsvp: Rsvp; events: WEvent[]; lang: Lang; onChange: () => void; showDate?: boolean }) {
  const t = COPY[lang];
  const mine = new Map(rsvp.events.map((e) => [e.key, e]));
  const a = rsvp.arrival;
  const extras: [string, string][] = [];
  if (rsvp.diet) extras.push([t.food, t.diets[rsvp.diet]]);
  if (a?.mode)
    extras.push([
      t.arrival,
      [t.modes[a.mode], a.mode !== "local" && a.from, a.mode !== "local" && a.at && when(a.at, lang), a.detail, a.pickup && t.withPickup].filter(Boolean).join(" · "),
    ]);
  if (rsvp.stay && (rsvp.stay.need || a?.mode || rsvp.diet)) extras.push([t.room, rsvp.stay.need ? t.roomsNights(rsvp.stay.rooms ?? 1, rsvp.stay.nights ?? 1) : t.noRoom]);
  return (
    <div>
      {showDate && rsvp.at && <p className="mb-4 text-center text-sm text-(--c-ink-2)">{t.repliedOn(dateLong(rsvp.at, lang))}</p>}
      <ul className="divide-y divide-(--c-line) rounded-xl border border-(--c-line) bg-white/60">
        {events.map((e) => {
          const r = mine.get(e.key);
          return (
            <li key={e.key} className="flex flex-col items-start gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-display text-lg leading-tight">{eventTitle(e, lang)}</span>
              {r ? <StatusBadge status={r.status} count={r.count} t={t} /> : <span className="text-sm text-(--c-ink-2)">{t.notSaid}</span>}
            </li>
          );
        })}
      </ul>
      {extras.length > 0 && (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {extras.map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/60 px-4 py-3 ring-1 ring-(--c-line)">
              <dt className="text-sm font-semibold text-(--c-ink-2)">{k}</dt>
              <dd className="mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {rsvp.message && (
        <blockquote className="mt-4 rounded-xl border-l-4 border-(--inv-gold) bg-white/60 px-4 py-3 font-serif text-[1.05rem] italic leading-relaxed">“{rsvp.message}”</blockquote>
      )}
      <button type="button" onClick={onChange} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full border-2 border-(--c-accent) px-6 font-semibold text-(--c-accent) hover:bg-(--c-accent)/5">
        {t.changeReply}
      </button>
    </div>
  );
}

export function ThankYou({
  name,
  rsvp,
  events,
  wedding,
  token,
  lang,
  onChange,
}: {
  name?: string;
  rsvp: Rsvp;
  events: WEvent[];
  wedding: PublicWedding;
  token?: string;
  lang: Lang;
  onChange: () => void;
}) {
  const t: Copy = COPY[lang];
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const yesKeys = new Set(rsvp.events.filter((e) => e.status === "yes").map((e) => e.key));
  const yes = events.filter((e) => yesKeys.has(e.key));
  const next = yes[0];

  const calendar = () => {
    const couple = coupleLine(wedding, "en");
    downloadIcs(`${wedding.slug}.ics`, buildIcs({ couple, slug: wedding.slug, events: yes, url: inviteUrl(wedding.slug, token) }));
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(wedding.hashtag ?? "");
      setCopied(true);
      toast(t.copied);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast(wedding.hashtag ?? "");
    }
  };

  return (
    <div className="text-center" aria-live="polite">
      <Diya className="mx-auto h-28 w-28" />
      <h2 id="reply-title" className="mt-1 font-display text-3xl leading-tight sm:text-4xl">
        {name ? t.thanks(name) : t.thanksAnon}
      </h2>
      <p className="mt-2 font-serif text-xl text-(--c-accent)">{next ? t.seeYou(eventTitle(next, lang)) : t.missYou}</p>
      <p className="mt-1 text-(--c-ink-2)">{t.saved}</p>

      <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
        {yes.length > 0 && (
          <button type="button" onClick={calendar} className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-(--c-accent) px-6 font-semibold text-(--c-on-accent)">
            <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3.5" y="5" width="17" height="15" rx="2" />
              <path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4" />
            </svg>
            {t.calendar}
          </button>
        )}
      </div>

      {wedding.hashtag && (
        <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-dashed border-(--inv-gold) px-4 py-3">
          <p className="text-sm font-semibold text-(--c-ink-2)">{t.share}</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="font-display text-2xl [overflow-wrap:anywhere]">{wedding.hashtag}</span>
            <button type="button" onClick={copy} className="min-h-10 rounded-full border-2 border-(--c-line) bg-white px-4 text-sm font-semibold text-(--c-accent)">
              {copied ? t.copied : t.copy}
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 text-left">
        <p className="mb-3 text-center text-sm font-semibold uppercase tracking-[0.14em] text-(--c-ink-2)">{t.yourReply}</p>
        <ReplySummary rsvp={rsvp} events={events} lang={lang} onChange={onChange} showDate={false} />
      </div>
    </div>
  );
}
