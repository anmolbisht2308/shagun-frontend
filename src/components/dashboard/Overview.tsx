"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, type ApiError, type Guest, type Summary, type Wedding } from "@/lib/api";
import { dateShort, plural, time, when } from "@/lib/format";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { useApi } from "./data";
import { ArrowLink, BarLegend, HeadcountBar, LoadError, MarigoldMark, SectionHead } from "./ui";

/* The "where are we" page: how the invitations are doing, who is coming, the next function, what needs doing. */
export function Overview() {
  const { wedding } = useWedding();
  const id = wedding._id;
  const summary = useApi<Summary>(`/api/weddings/${id}/summary`);
  const guests = useApi<{ items: Guest[] }>(`/api/weddings/${id}/guests`);
  const s = summary.data;
  const base = `/app/w/${id}`;

  if (summary.error) return <LoadError message={summary.error} retry={summary.reload} />;
  if (!s)
    return (
      <div aria-busy="true" aria-label="Loading" className="grid gap-4 lg:grid-cols-3">
        <div className="skeleton h-72 lg:col-span-2" />
        <div className="skeleton h-72" />
        <div className="skeleton h-56 lg:col-span-2" />
        <div className="skeleton h-56" />
      </div>
    );

  const settingUp = wedding.events.length === 0 || s.invitations === 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3 lg:items-start lg:gap-5">
      {settingUp && <SetupChecklist wedding={wedding} summary={s} base={base} />}
      {s.invitations > 0 && <Funnel s={s} />}
      {wedding.events.length > 0 && <NextFunction wedding={wedding} s={s} base={base} />}
      {s.invitations > 0 && <NeedsAttention s={s} guests={guests.data?.items ?? null} base={base} />}
      {s.invitations > 0 && s.events.length > 0 && <FunctionBars s={s} base={base} />}
      <Announcements />
      <LatestBlessings s={s} base={base} />
    </div>
  );
}

/* ---------------- setup ---------------- */
function SetupChecklist({ wedding, summary, base }: { wedding: Wedding; summary: Summary; base: string }) {
  const steps = [
    { done: wedding.events.length > 0, title: "Add your functions", body: "Mehendi, haldi, sangeet, the wedding: with dates, times and venues.", href: `${base}/invite`, cta: "Add functions" },
    { done: summary.invitations > 0, title: "Add your guests", body: "Paste names and numbers from your phone or a list. One line per family.", href: `${base}/guests`, cta: "Add guests" },
    { done: summary.sent > 0, title: "Send the invitations", body: "Each family gets its own link on WhatsApp, with your message ready to send.", href: `${base}/send`, cta: "Start sending" },
  ];
  const next = steps.findIndex((x) => !x.done);
  return (
    <section aria-labelledby="setup-h" className="panel p-4 sm:p-6 lg:col-span-3">
      <div className="flex items-start gap-3">
        <MarigoldMark size={40} />
        <div>
          <h2 id="setup-h" className="section-title">
            Let&rsquo;s get the invitations ready
          </h2>
          <p className="text-sm text-ink-2">Three steps. Your numbers will appear here as families reply.</p>
        </div>
      </div>
      <ol className="mt-5 grid gap-3 md:grid-cols-3">
        {steps.map((x, i) => (
          <li key={x.title} className={`rounded-lg border p-4 ${i === next ? "border-kumkum bg-kumkum-soft/40" : "border-line"}`}>
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span aria-hidden className={`grid size-6 place-items-center rounded-full text-xs ${x.done ? "bg-yes text-white" : "border border-line-strong text-ink-2"}`}>
                {x.done ? "✓" : i + 1}
              </span>
              {x.title}
              {x.done && <span className="sr-only">(done)</span>}
            </p>
            <p className="mt-1.5 text-sm text-ink-2">{x.body}</p>
            {!x.done && (
              <Link href={x.href} className={`mt-3 ${i === next ? "btn-kumkum" : "btn-ghost"}`}>
                {x.cta}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- the funnel ---------------- */
function Funnel({ s }: { s: Summary }) {
  const rows = [
    { label: "Sent", n: s.sent, note: s.invitations - s.sent ? `${s.invitations - s.sent} not sent yet` : "All sent" },
    { label: "Opened", n: s.opened, note: s.sent - s.opened > 0 ? `${s.sent - s.opened} not opened yet` : "Everyone has opened it" },
    { label: "Replied", n: s.replied, note: s.pending ? `${s.pending} still to reply` : "Everyone has replied" },
  ];
  return (
    <section aria-labelledby="funnel-h" className="panel p-4 sm:p-6 lg:col-span-2">
      <h2 id="funnel-h" className="eyebrow">
        Where things stand
      </h2>
      <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="text-[3.25rem] font-semibold leading-none tracking-tight text-ink sm:text-[3.75rem]">{s.comingPeople.toLocaleString("en-IN")}</p>
          <p className="mt-1.5 text-sm font-medium text-ink-2">people coming so far</p>
        </div>
        <dl className="flex flex-wrap gap-x-6 gap-y-2 pb-1 text-sm">
          <div>
            <dt className="text-ink-3">Invitations</dt>
            <dd className="text-lg font-semibold text-ink">{s.invitations}</dd>
          </div>
          <div>
            <dt className="text-ink-3">People invited</dt>
            <dd className="text-lg font-semibold text-ink">{s.invitedPeople}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Still to reply</dt>
            <dd className="text-lg font-semibold text-ink">{s.pending}</dd>
          </div>
        </dl>
      </div>
      <ul className="mt-6 space-y-4" aria-label="Invitations sent, opened and replied">
        {rows.map((r, i) => {
          const pct = s.invitations ? Math.round((r.n / s.invitations) * 100) : 0;
          return (
            <li key={r.label} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[5rem_1fr_12.5rem]">
              <span className="text-sm font-semibold text-ink">{r.label}</span>
              <div role="img" aria-label={`${r.label}: ${r.n} of ${s.invitations} invitations`} title={`${r.label}: ${r.n} of ${s.invitations}`} className="h-3 overflow-hidden rounded-full bg-kumkum-soft">
                <span className="grow-x block h-full rounded-full bg-kumkum" style={{ width: `${pct}%`, ["--d" as string]: `${i * 120}ms` }} />
              </div>
              <span className="num col-start-2 text-sm text-ink-2 sm:col-start-3">
                <b className="font-semibold text-ink">{r.n}</b> of {s.invitations} · {r.note}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------- next function ---------------- */
function useNow(every = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

function countdown(ms: number) {
  const mins = Math.max(0, Math.floor(ms / 60_000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d >= 2) return [`${d}`, "days", `${h} hours`];
  if (d === 1) return [`${24 + h}`, "hours", `${m} min`];
  if (h > 0) return [`${h}`, h === 1 ? "hour" : "hours", `${m} min`];
  return [`${m}`, "min", ""];
}

function NextFunction({ wedding, s, base }: { wedding: Wedding; s: Summary; base: string }) {
  const now = useNow();
  const upcoming = wedding.events.filter((e) => new Date(e.startsAt).getTime() > now);
  const next = upcoming[0];
  if (!next)
    return (
      <section className="panel flex flex-col justify-center p-4 text-center sm:p-6" aria-label="Functions">
        <MarigoldMark size={40} />
        <p className="mt-2 font-display text-xl text-ink">All the functions are done</p>
        <p className="mt-1 text-sm text-ink-2">Thank the families who came: the Shagun tab has WhatsApp messages ready.</p>
      </section>
    );
  const e = s.events.find((x) => x.key === next.key);
  const [big, unit, rest] = countdown(new Date(next.startsAt).getTime() - now);
  return (
    <section aria-labelledby="next-h" className="panel flex flex-col p-4 sm:p-6">
      <p className="eyebrow">Next function</p>
      <h2 id="next-h" className="mt-1 font-display text-2xl leading-tight text-ink">
        {next.title}
      </h2>
      <p className="mt-0.5 text-sm text-ink-2">
        {when(next.startsAt)}
        {next.venue ? ` · ${next.venue}` : ""}
      </p>
      <p className="mt-4 flex items-baseline gap-1.5 text-ink" aria-live="off">
        <span className="text-[2.25rem] font-semibold leading-none tracking-tight">{big}</span>
        <span className="text-base font-semibold">{unit}</span>
        {rest && <span className="text-sm text-ink-3">{rest} to go</span>}
        {!rest && <span className="text-sm text-ink-3">to go</span>}
      </p>
      {e && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-sm text-ink-2">
            <b className="text-lg font-semibold text-ink">{e.yesPeople}</b> coming
            {e.maybePeople > 0 && (
              <>
                {" "}
                · <b className="font-semibold text-ink">{e.maybePeople}</b> maybe
              </>
            )}{" "}
            · {e.pending} {e.pending === 1 ? "family" : "families"} not replied
          </p>
          <div className="mt-2">
            <HeadcountBar yes={e.yesPeople} maybe={e.maybePeople} total={e.invitedPeople} label={`${next.title}: ${e.yesPeople} coming, ${e.maybePeople} maybe, of ${e.invitedPeople} invited`} />
          </div>
          <p className="mt-1.5 text-xs text-ink-3">of {plural(e.invitedPeople, "person", "people")} invited</p>
        </div>
      )}
      {upcoming.length > 1 && <p className="mt-auto pt-4 text-xs text-ink-3">Then: {upcoming.slice(1, 3).map((x) => `${x.title}, ${dateShort(x.startsAt)}`).join(" · ")}</p>}
      <div className="mt-2">
        <ArrowLink href={`${base}/replies`}>Headcount for every function</ArrowLink>
      </div>
    </section>
  );
}

/* ---------------- needs attention ---------------- */
function NeedsAttention({ s, guests, base }: { s: Summary; guests: Guest[] | null; base: string }) {
  const names = (list: { name: string }[], n = 3) => list.slice(0, n).map((g) => g.name).join(", ") + (list.length > n ? ` and ${list.length - n} more` : "");
  const items: { key: string; count: number; title: string; detail: string; href: string; cta: string }[] = [];
  if (guests) {
    const notSent = guests.filter((g) => !g.sentAt);
    const notOpened = guests.filter((g) => g.sentAt && !g.openedAt && !g.rsvp?.at);
    const noReply = guests.filter((g) => g.openedAt && !g.rsvp?.at);
    if (notSent.length) items.push({ key: "send", count: notSent.length, title: `${plural(notSent.length, "invitation")} not sent yet`, detail: names(notSent), href: `${base}/send`, cta: "Send now" });
    if (noReply.length) items.push({ key: "remind", count: noReply.length, title: "Opened but haven't replied", detail: names(noReply), href: `${base}/send`, cta: "Send a reminder" });
    if (notOpened.length) items.push({ key: "unopened", count: notOpened.length, title: "Sent but not opened yet", detail: names(notOpened), href: `${base}/send`, cta: "Check on WhatsApp" });
  }
  const pickups = s.arrivals.filter((a) => a.pickup);
  if (pickups.length)
    items.push({
      key: "pickups",
      count: pickups.length,
      title: `${plural(pickups.length, "pickup")} needed`,
      detail: pickups.slice(0, 3).map((a) => `${a.name}${a.at ? ` (${dateShort(a.at)}, ${time(a.at)})` : ""}`).join(", "),
      href: `${base}/stay`,
      cta: "Plan pickups",
    });
  if (s.stay.unassigned.length)
    items.push({ key: "rooms", count: s.stay.unassigned.length, title: `${plural(s.stay.unassigned.length, "family", "families")} waiting for a room`, detail: names(s.stay.unassigned), href: `${base}/stay#rooms`, cta: "Give rooms" });

  return (
    <section aria-labelledby="attn-h" className="panel p-4 sm:p-6 lg:col-span-2">
      <SectionHead id="attn-h" title="Needs attention" />
      {!guests ? (
        <div className="space-y-2" aria-busy="true">
          <div className="skeleton h-14" />
          <div className="skeleton h-14" />
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-md bg-yes-soft px-3 py-2.5 text-sm text-ink">
          <span className="font-semibold text-yes">All clear.</span> Nothing needs you right now.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((it) => (
            <li key={it.key} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[2.25rem_minmax(0,1fr)_auto] sm:gap-x-4">
              <span className="num grid size-9 shrink-0 place-items-center rounded-full bg-gold-soft text-sm font-semibold text-gold-ink" aria-hidden>
                {it.count}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-ink">{it.title}</p>
                <p className="line-clamp-2 text-sm text-ink-2">{it.detail}</p>
              </div>
              <Link href={it.href} className="btn-ghost col-start-2 justify-self-start sm:col-start-3">
                {it.cta}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- per-function bars ---------------- */
function FunctionBars({ s, base }: { s: Summary; base: string }) {
  return (
    <section aria-labelledby="fn-h" className="panel p-4 sm:p-6">
      <SectionHead id="fn-h" title="Coming to each function" sub="People, from families' replies" />
      <BarLegend className="mb-4" />
      <ul className="space-y-3.5">
        {s.events.map((e, i) => (
          <li key={e.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-semibold text-ink">
                {e.title} <span className="font-normal text-ink-3">{dateShort(e.startsAt)}</span>
              </span>
              <span className="num shrink-0 text-ink-2">
                <b className="font-semibold text-ink">{e.yesPeople}</b>
                {e.maybePeople ? ` + ${e.maybePeople} maybe` : ""}
              </span>
            </div>
            <div className="mt-1.5">
              <HeadcountBar delay={i * 60} yes={e.yesPeople} maybe={e.maybePeople} total={e.invitedPeople} label={`${e.title}: ${e.yesPeople} coming, ${e.maybePeople} maybe, of ${e.invitedPeople} invited`} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <ArrowLink href={`${base}/replies`}>Full headcount</ArrowLink>
      </div>
    </section>
  );
}

/* ---------------- announcements ---------------- */
function Announcements() {
  const { wedding, setWedding } = useWedding();
  const toast = useToast();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const list = wedding.announcements ?? [];

  async function post(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (t.length < 2) return;
    setBusy("post");
    try {
      const r = await api<{ announcements: Wedding["announcements"] }>(`/api/weddings/${wedding._id}/announcements`, { body: { text: t } });
      setWedding({ ...wedding, announcements: r.announcements });
      setText("");
      toast("Posted. It's on every invitation now.");
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(null);
    }
  }
  async function remove(aid: string) {
    setBusy(aid);
    try {
      const r = await api<{ announcements: Wedding["announcements"] }>(`/api/weddings/${wedding._id}/announcements/${aid}`, { method: "DELETE" });
      setWedding({ ...wedding, announcements: r.announcements });
      toast("Removed from the invitations");
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="ann-h" className="panel p-4 sm:p-6 lg:col-span-2">
      <SectionHead id="ann-h" title="Announcements" sub="A short update shown at the top of every invitation. Families see it when they open their link." />
      <form onSubmit={post}>
        <label htmlFor="ann-text" className="sr-only">
          New announcement
        </label>
        <textarea
          id="ann-text"
          className="field min-h-20 resize-y"
          rows={2}
          maxLength={280}
          placeholder="Baraat leaves at 7:30 PM from Clarks Inn"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-3" aria-live="polite">
            {text.length > 200 ? `${280 - text.length} characters left` : "Keep it to one line if you can."}
          </span>
          <button type="submit" className="btn-kumkum" disabled={busy === "post" || text.trim().length < 2}>
            {busy === "post" ? "Posting…" : "Post on invitations"}
          </button>
        </div>
      </form>
      {list.length > 0 ? (
        <ul className="mt-5 divide-y divide-line border-t border-line" aria-live="polite">
          {list.map((a) => (
            <li key={a._id} className="flex items-start gap-3 py-3">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
              <div className="min-w-0 flex-1">
                <p className="text-ink">{a.text}</p>
                <p className="text-xs text-ink-3">Posted {when(a.at)}</p>
              </div>
              <button type="button" className="btn-quiet -my-1 shrink-0 text-ink-2" onClick={() => remove(a._id)} disabled={busy === a._id} aria-label={`Remove announcement: ${a.text}`}>
                {busy === a._id ? "Removing…" : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-ink-3">Nothing posted yet. Use this for timings, the shuttle, a change of venue.</p>
      )}
    </section>
  );
}

/* ---------------- blessings ---------------- */
function LatestBlessings({ s, base }: { s: Summary; base: string }) {
  const latest = useMemo(() => s.blessings.slice(0, 3), [s.blessings]);
  return (
    <section aria-labelledby="bless-h" className="panel p-4 sm:p-6">
      <SectionHead id="bless-h" title="Latest blessings" />
      {latest.length === 0 ? (
        <p className="text-sm text-ink-3">When families reply, the wishes they leave for the couple will appear here.</p>
      ) : (
        <ul className="space-y-3">
          {latest.map((b) => (
            <li key={b.name + b.at} className="rounded-lg bg-gold-soft/60 px-4 py-3">
              <p className="font-serif text-[1.05rem] leading-relaxed text-ink">&ldquo;{b.message}&rdquo;</p>
              <p className="mt-1 text-xs font-medium text-ink-2">{b.name}</p>
            </li>
          ))}
        </ul>
      )}
      {s.blessings.length > 0 && (
        <div className="mt-2">
          <ArrowLink href={`${base}/shagun#blessings`}>All {s.blessings.length} blessings</ArrowLink>
        </div>
      )}
    </section>
  );
}
