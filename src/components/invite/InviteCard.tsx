"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Rsvp, WEvent } from "@/lib/api";
import { dateLong, dateShort, time } from "@/lib/format";
import { Diya, EventMark, Ganesh, Toran } from "@/components/ui/Ornaments";
import { COPY, cityOf, coupleLine, couplePair, eventTitle, mainEvent, pick, sortEvents, type Copy, type Lang, type PublicWedding } from "./copy";
import { RV, useMinute } from "./hooks";
import { StatusBadge } from "./RsvpBits";

/* The invitation itself, read top to bottom like a folded card: toran, Ganesh, the blessing, the couple, the hosts,
   a countdown, the functions, then the reply (passed in as children), contacts and the hashtag. */
export function InviteCard({
  wedding,
  lang,
  guestName,
  rsvp,
  children,
}: {
  wedding: PublicWedding;
  lang: Lang;
  guestName?: string;
  rsvp?: Rsvp;
  children?: ReactNode;
}) {
  const t = COPY[lang];
  const events = sortEvents(wedding.events);
  const main = mainEvent(events);
  const [first, second] = couplePair(wedding);
  const notice = wedding.announcements?.[0];

  return (
    <>
      <Toran className="block h-[112px] w-full sm:h-[150px] lg:h-[clamp(190px,18.5vw,240px)]" />

      <div className="relative mx-auto max-w-2xl px-3 sm:px-6">
        {/* the card's double gold rule, arched at the top like a mehrab */}
        <div aria-hidden className="pointer-events-none absolute inset-x-3 -top-2 bottom-0 rounded-t-[9rem] border border-(--inv-gold)/55 sm:inset-x-6 sm:rounded-t-[16rem]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-[18px] top-[4px] bottom-1.5 rounded-t-[8.6rem] border border-(--inv-gold)/30 sm:inset-x-[30px] sm:rounded-t-[15.6rem]" />

        <div className="relative px-5 pb-10 text-center sm:px-12">
          {notice && (
            <aside className="rise mx-auto mb-7 max-w-md rounded-lg border border-(--inv-gold)/60 bg-(--inv-card) px-4 py-3 text-left text-(--c-ink) shadow-[0_6px_20px_-12px_rgb(0_0_0/0.4)]" style={{ ["--d" as string]: "80ms" }}>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-(--c-accent)">
                <span aria-hidden className="inline-block size-1.5 rotate-45 bg-(--c-accent)" />
                {t.notice}
              </p>
              <p className="mt-1 text-[0.95rem] leading-snug">{notice.text}</p>
            </aside>
          )}

          {wedding.invocation && (
            <div className="rise pt-4" style={{ ["--d" as string]: "120ms" }}>
              <Ganesh className="mx-auto h-[72px] w-[72px] text-(--inv-label) sm:h-20 sm:w-20" />
              <p lang="sa" className="mt-3 font-serif text-lg text-(--inv-label) sm:text-xl">
                {t.invocation}
              </p>
            </div>
          )}

          <Rule className="rise my-6" />

          <div className="rise" style={{ ["--d" as string]: "200ms" }}>
            {guestName && <p className="mb-3 font-serif text-xl text-(--inv-ink) sm:text-2xl">{t.dear(guestName)}</p>}
            <p className="mx-auto max-w-md font-serif text-[1.05rem] leading-relaxed text-(--inv-ink-2) sm:text-lg">{pick(lang, wedding.blessing, wedding.blessingHi) || t.blessing}</p>
          </div>

          <div className="rise mt-8" style={{ ["--d" as string]: "300ms" }}>
            <h1 className="sr-only">{coupleLine(wedding, lang)}</h1>
            <Name person={first} lang={lang} />
            <p aria-hidden className="my-3 flex items-center justify-center gap-3 font-display text-3xl text-(--inv-label) sm:text-4xl">
              <span className="h-px w-12 bg-(--inv-gold)/70 sm:w-20" />
              {t.joiner}
              <span className="h-px w-12 bg-(--inv-gold)/70 sm:w-20" />
            </p>
            <Name person={second} lang={lang} />
          </div>

          <p className="rise mx-auto mt-7 max-w-sm font-serif text-[1.05rem] italic leading-relaxed text-(--inv-ink-2)" style={{ ["--d" as string]: "380ms" }}>
            {t.inviteLine}
          </p>

          {main && (
            <div className="rise mx-auto mt-6 max-w-sm border-y-2 border-double border-(--inv-gold)/70 py-3" style={{ ["--d" as string]: "440ms" }}>
              <p className="font-display text-xl text-(--inv-ink) sm:text-2xl">{dateLong(main.startsAt, lang)}</p>
              {cityOf(main) && <p className="mt-0.5 text-sm font-semibold uppercase tracking-[0.18em] text-(--inv-label)">{cityOf(main)}</p>}
            </div>
          )}

          {(wedding.hosts || wedding.hostsHi) && (
            <section data-rv className={`mt-10 ${RV}`} aria-label={t.hostsLabel}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-(--inv-label)">{t.hostsLabel}</p>
              <p className="mx-auto mt-2 max-w-md font-serif text-lg leading-relaxed text-(--inv-ink)">{pick(lang, wedding.hosts, wedding.hostsHi)}</p>
            </section>
          )}

          {events.length > 0 && <Countdown events={events} t={t} lang={lang} />}
          {typeof wedding.coming === "number" && wedding.coming > 0 && (
            <p data-rv className={`mt-4 text-sm font-semibold text-(--inv-ink-2) ${RV}`}>
              {lang === "hi" ? `अब तक ${wedding.coming.toLocaleString("hi-IN")} लोग आने की पुष्टि कर चुके हैं` : `${wedding.coming.toLocaleString("en-IN")} people have said they're coming`}
            </p>
          )}
        </div>
      </div>

      <Events events={events} lang={lang} t={t} personal={!!guestName} rsvp={rsvp} />

      {children}

      <Closing wedding={wedding} t={t} />
    </>
  );
}

function Rule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-2 ${className}`}>
      <span className="h-px w-16 bg-linear-to-r from-transparent to-(--inv-gold)" />
      <span className="size-1 rounded-full bg-(--inv-gold)" />
      <span className="size-2 rotate-45 bg-(--inv-gold)" />
      <span className="size-1 rounded-full bg-(--inv-gold)" />
      <span className="h-px w-16 bg-linear-to-l from-transparent to-(--inv-gold)" />
    </div>
  );
}

function Name({ person, lang }: { person: PublicWedding["bride"]; lang: Lang }) {
  const en = person?.name;
  const hi = person?.nameHi;
  const main = lang === "hi" && hi ? hi : en || hi || "";
  const sub = lang === "hi" ? (hi ? en : undefined) : hi;
  const parents = pick(lang, person?.parents, person?.parentsHi);
  return (
    <div>
      <p aria-hidden className="font-display text-[3.4rem] leading-[1.05] text-(--inv-accent) [text-shadow:0_1px_0_rgb(0_0_0/0.06)] sm:text-7xl">
        {main}
      </p>
      {sub && (
        <p aria-hidden lang={lang === "hi" ? "en" : "hi"} className="mt-1 font-serif text-2xl text-(--inv-label) sm:text-[1.7rem]">
          {sub}
        </p>
      )}
      {parents && <p className="mx-auto mt-2 max-w-xs text-[0.95rem] leading-snug text-(--inv-ink-2)">{parents}</p>}
    </div>
  );
}

function Countdown({ events, t, lang }: { events: WEvent[]; t: Copy; lang: Lang }) {
  const minute = useMinute();
  const firstEvent = events[0];
  const at = Math.floor(new Date(firstEvent.startsAt).getTime() / 60_000);
  const left = minute == null ? null : at - minute;
  const cells: [number, string][] = left == null || left <= 0 ? [] : [[Math.floor(left / 1440), t.days], [Math.floor((left % 1440) / 60), t.hours], [left % 60, t.minutes]];
  return (
    <section data-rv className={`mt-10 ${RV}`} aria-label={t.countdownTo(eventTitle(firstEvent, lang))}>
      {left != null && left <= 0 ? (
        <p className="font-display text-2xl text-(--inv-ink)">{t.begun}</p>
      ) : (
        <>
          <div className="flex justify-center gap-2.5 sm:gap-4" aria-live="off">
            {(cells.length ? cells : [[0, t.days], [0, t.hours], [0, t.minutes]]).map(([n, label]) => (
              <div key={label} className="grid w-[84px] place-items-center rounded-xl border border-(--inv-gold)/60 bg-(--inv-soft) py-3 sm:w-24">
                <span className={`num font-display text-3xl leading-none text-(--inv-ink) sm:text-4xl ${minute == null ? "opacity-0" : ""}`}>{n}</span>
                <span className="mt-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-(--inv-ink-2)">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-(--inv-ink-2)">{t.countdownTo(eventTitle(firstEvent, lang))}</p>
        </>
      )}
    </section>
  );
}

function Events({ events, lang, t, personal, rsvp }: { events: WEvent[]; lang: Lang; t: Copy; personal: boolean; rsvp?: Rsvp }) {
  if (!events.length) return null;
  const mine = new Map((rsvp?.events ?? []).map((r) => [r.key, r]));
  return (
    <section aria-labelledby="functions" className="relative mx-auto mt-4 max-w-2xl px-4 sm:px-6">
      <div data-rv className={`text-center ${RV}`}>
        <h2 id="functions" className="font-display text-3xl text-(--inv-ink) sm:text-4xl">
          {t.functions}
        </h2>
        <p className="mt-1 text-(--inv-ink-2)">{personal ? t.functionsFor(events.length) : t.functionsAll(events.length)}</p>
      </div>
      <ol className="relative mt-8 space-y-5 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-px before:bg-(--inv-gold)/60 sm:before:left-[35px]">
        {events.map((e) => {
          const other = lang === "hi" ? e.title : e.titleHi;
          const r = mine.get(e.key);
          return (
            <li key={e.key} data-rv className={`relative flex gap-3 sm:gap-5 ${RV}`}>
              <div className="pt-3">
                <span className="hidden sm:block">
                  <EventMark kind={e.kind} size={72} />
                </span>
                <span className="sm:hidden">
                  <EventMark kind={e.kind} size={56} />
                </span>
              </div>
              <article className="flex-1 rounded-2xl border border-(--inv-gold)/50 bg-(--inv-card) p-4 text-left text-(--c-ink) shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)] sm:p-5">
                <p className="text-sm font-semibold text-(--c-accent)">
                  <span className="sm:hidden">{dateShort(e.startsAt, lang)}</span>
                  <span className="hidden sm:inline">{dateLong(e.startsAt, lang)}</span>
                  <span aria-hidden> · </span>
                  <span className="whitespace-nowrap">{time(e.startsAt, lang)}</span>
                </p>
                <h3 className="mt-1 font-display text-2xl leading-tight sm:text-[1.7rem]">{eventTitle(e, lang)}</h3>
                {other && (
                  <p lang={lang === "hi" ? "en" : "hi"} className="font-serif text-[1.05rem] text-(--c-ink-2)">
                    {other}
                  </p>
                )}
                {r && (
                  <p className="mt-2">
                    <StatusBadge status={r.status} count={r.count} t={t} />
                  </p>
                )}
                {(e.venue || e.address) && (
                  <div className="mt-3 border-t border-(--c-line) pt-3">
                    {e.venue && <p className="font-semibold">{e.venue}</p>}
                    {e.address && <p className="text-[0.95rem] leading-snug text-(--c-ink-2)">{e.address}</p>}
                  </div>
                )}
                {e.dress && (
                  <p className="mt-2 text-[0.95rem]">
                    <span className="font-semibold">{t.dress}: </span>
                    {e.dress}
                  </p>
                )}
                {e.note && <p className="mt-2 font-serif text-[0.98rem] italic leading-snug text-(--c-ink-2)">{e.note}</p>}
                {e.mapUrl && (
                  <a
                    href={e.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-(--c-accent)/40 px-4 text-sm font-semibold text-(--c-accent) hover:bg-(--c-accent)/5"
                  >
                    <PinIcon />
                    {t.maps}
                    <span className="sr-only">: {e.venue ?? eventTitle(e, lang)}</span>
                  </a>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Closing({ wedding, t }: { wedding: PublicWedding; t: Copy }) {
  const contacts = wedding.contacts ?? [];
  return (
    <footer className="mx-auto mt-14 max-w-2xl px-5 text-center">
      {contacts.length > 0 && (
        <section data-rv className={RV} aria-labelledby="help">
          <h2 id="help" className="text-xs font-semibold uppercase tracking-[0.2em] text-(--inv-label)">
            {t.help}
          </h2>
          <ul className="mt-3 flex flex-wrap justify-center gap-3">
            {contacts.map((c) => (
              <li key={c.phone + c.name}>
                <a
                  href={`tel:+91${c.phone.replace(/\D/g, "").slice(-10)}`}
                  className="flex min-h-12 items-center gap-3 rounded-full border border-(--inv-gold)/60 bg-(--inv-soft) py-1.5 pl-2 pr-5 text-left"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-(--inv-accent) text-(--inv-on-accent)">
                    <PhoneIcon />
                  </span>
                  <span>
                    <span className="block font-semibold leading-tight text-(--inv-ink)">{c.name}</span>
                    <span className="num block text-sm text-(--inv-ink-2)">
                      {t.call} · {c.phone.replace(/\D/g, "").slice(-10).replace(/(\d{5})(\d{5})/, "$1 $2")}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div data-rv className={`mt-12 ${RV}`}>
        <div className="flex items-end justify-center gap-6">
          <Diya className="h-16 w-16" phase={0} />
          <Diya className="h-20 w-20" phase={0.6} />
          <Diya className="h-16 w-16" phase={1.1} />
        </div>
        <p className="mt-3 font-serif text-lg text-(--inv-ink)">{t.awaiting}</p>
        {wedding.hashtag && <p className="mt-2 font-display text-2xl text-(--inv-label) [overflow-wrap:anywhere]">{wedding.hashtag}</p>}
      </div>
      <p className="mt-10 text-xs text-(--inv-ink-2)">
        <Link href="/" className="underline decoration-(--inv-gold) underline-offset-4">
          {t.madeWith}
        </Link>
      </p>
    </footer>
  );
}

export function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}
