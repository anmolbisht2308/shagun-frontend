"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Guest, Summary, WEvent } from "@/lib/api";
import { coupleName, dateLong, plural, when } from "@/lib/format";
import { useWedding } from "@/components/host/WeddingContext";
import { answerFor, dietLabel, DIETS, SIDE_LABEL, useApi } from "./data";
import { BarLegend, CsvButton, Empty, HeadcountBar, LoadError, StatTile, Swatch, TilesSkeleton } from "./ui";

type Row = { g: Guest; count: number };
type Detail = { yes: Row[]; maybe: Row[]; no: Row[]; pending: Row[]; diet: Record<string, number>; sides: Record<string, number> };

/* Headcount per function, for the family and the caterer. Prints cleanly (print: variants). */
export function Headcount() {
  const { wedding } = useWedding();
  const id = wedding._id;
  const summary = useApi<Summary>(`/api/weddings/${id}/summary`);
  const guests = useApi<{ items: Guest[] }>(`/api/weddings/${id}/guests`);
  const [printedAt] = useState(() => new Date());
  const s = summary.data;

  const details = useMemo(() => {
    const m = new Map<string, Detail>();
    const items: Guest[] = guests.data?.items ?? [];
    if (!guests.data) return m;
    for (const ev of wedding.events) {
      const d: Detail = { yes: [], maybe: [], no: [], pending: [], diet: {}, sides: {} };
      for (const guest of items) {
        const g: Guest = guest;
        if (!g.events.includes(ev.key)) continue;
        const a = answerFor(g.rsvp, ev.key);
        if (!a) {
          d.pending.push({ g, count: g.maxPeople });
          continue;
        }
        const count = a.count ?? 1;
        d[a.status].push({ g, count });
        if (a.status !== "no") {
          const k = g.rsvp?.diet || "not said";
          d.diet[k] = (d.diet[k] ?? 0) + count;
        }
        if (a.status === "yes") d.sides[g.side] = (d.sides[g.side] ?? 0) + count;
      }
      for (const list of [d.yes, d.maybe, d.no, d.pending]) list.sort((x, y) => x.g.name.localeCompare(y.g.name));
      m.set(ev.key, d);
    }
    return m;
  }, [guests.data, wedding.events]);

  if (summary.error) return <LoadError message={summary.error} retry={summary.reload} />;

  const sides = s ? (["bride", "groom", "both"] as const).filter((k) => s.sides[k].invitations > 0) : [];
  const dietTotal = s ? Object.values(s.diet).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="print:text-[12px] print:[print-color-adjust:exact] print:[-webkit-print-color-adjust:exact]">
      {/* The site header and the wedding tabs are shared; keep them off the caterer's printout. */}
      <style media="print">{`header.sticky, div:has(> div > nav[aria-label="Wedding sections"]) { display: none !important; } body { background: #fff !important; } @page { margin: 12mm; }`}</style>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink sm:text-[1.75rem]">Headcount</h2>
          <p className="text-sm text-ink-2 print:hidden">Who is coming to each function. The caterer number counts everyone who said yes or maybe.</p>
          <p className="hidden text-sm text-ink-2 print:block">
            {coupleName(wedding)} · printed {dateLong(printedAt)}. Caterer numbers = coming + maybe.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <CsvButton weddingId={id} type="headcount" filename={`${wedding.slug}-headcount.csv`} label="Export CSV" />
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
              <path d="M5.5 7V3h9v4M5.5 14H3.5V8.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5V14h-2M5.5 11.5h9V17h-9z" />
            </svg>
            Print for the caterer
          </button>
        </div>
      </div>

      {!s ? (
        <div className="mt-5 space-y-4">
          <TilesSkeleton />
          <div className="skeleton h-64" />
        </div>
      ) : wedding.events.length === 0 ? (
        <div className="mt-5">
          <Empty title="No functions yet" action={<Link className="btn-kumkum" href={`/app/w/${id}/invite`}>Add functions</Link>}>
            Add the mehendi, sangeet and wedding to the invitation and the headcount for each will show up here.
          </Empty>
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
            <StatTile label="People coming" value={s.comingPeople} sub={`to at least one function`} tone="yes" />
            <StatTile label="Families replied" value={`${s.replied} of ${s.invitations}`} sub={`${s.pending} not replied yet`} />
            {sides.slice(0, 2).map((k) => (
              <StatTile key={k} label={SIDE_LABEL[k]} value={`${s.sides[k].coming} coming`} sub={plural(s.sides[k].invitations, "invitation")} />
            ))}
            {sides.length < 2 && <StatTile label="Invited" value={`${s.invitedPeople} people`} sub={plural(s.invitations, "invitation")} />}
          </div>
          {sides.length > 2 && (
            <p className="mt-2 text-sm text-ink-2">
              {SIDE_LABEL.both}: {s.sides.both.coming} coming from {plural(s.sides.both.invitations, "invitation")}
            </p>
          )}

          {dietTotal > 0 && (
            <div className="panel mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm">
              <span className="font-semibold text-ink">Food, everyone coming</span>
              {DIETS.filter((d) => s.diet[d.key]).map((d) => (
                <span key={d.key} className="text-ink-2">
                  {d.label} <b className="num font-semibold text-ink">{s.diet[d.key]}</b>
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <h3 className="section-title">By function</h3>
            <BarLegend />
          </div>
          <ul className="mt-3 grid gap-4 lg:grid-cols-2 print:block print:space-y-3">
            {wedding.events.map((ev, i) => {
              const e = s.events.find((x) => x.key === ev.key);
              return e ? <FunctionCard key={ev.key} ev={ev} e={e} d={details.get(ev.key)} index={i} showSides={sides.length > 1} /> : null;
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function FunctionCard({ ev, e, d, index, showSides }: { ev: WEvent; e: Summary["events"][number]; d?: Detail; index: number; showSides: boolean }) {
  const [open, setOpen] = useState(false);
  const caterer = e.yesPeople + e.maybePeople;
  const listId = `who-${ev.key}`;
  return (
    <li className="panel flex flex-col p-4 sm:p-5 print:mb-3 print:break-inside-avoid print:rounded-none print:border-line-strong">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h4 className="font-display text-xl leading-tight text-ink">{ev.title}</h4>
          <p className="mt-0.5 text-sm text-ink-2">
            {when(ev.startsAt)}
            {ev.venue ? ` · ${ev.venue}` : ""}
          </p>
        </div>
        <div className="rounded-md bg-gold-soft px-3 py-2 text-right print:border print:border-line-strong">
          <p className="text-xs font-semibold text-gold-ink">For the caterer</p>
          <p className="text-2xl font-semibold leading-tight text-ink">{caterer}</p>
          <p className="text-[11px] text-ink-2">
            {e.yesPeople} coming + {e.maybePeople} maybe
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm xs:grid-cols-3 sm:grid-cols-5 print:grid-cols-5">
        <Stat label="Invited" value={`${e.invitedPeople}`} unit="people" />
        <Stat label="Coming" value={`${e.yesPeople}`} unit="people" sub={plural(e.yes, "family", "families")} swatch="yes" />
        <Stat label="Maybe" value={`${e.maybePeople}`} unit="people" swatch="maybe" />
        <Stat label="Can't come" value={`${e.no}`} unit={e.no === 1 ? "family" : "families"} swatch="no" />
        <Stat label="Not replied" value={`${e.pending}`} unit={e.pending === 1 ? "family" : "families"} swatch="pending" />
      </dl>

      <div className="mt-3">
        <HeadcountBar thick delay={index * 60} yes={e.yesPeople} maybe={e.maybePeople} total={e.invitedPeople} label={`${ev.title}: ${e.yesPeople} coming, ${e.maybePeople} maybe, of ${e.invitedPeople} invited`} />
      </div>

      {d && (Object.keys(d.diet).length > 0 || (showSides && Object.keys(d.sides).length > 0)) && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
          {Object.keys(d.diet).length > 0 && (
            <p>
              <span className="text-ink-3">Food: </span>
              {DIETS.filter((x) => d.diet[x.key])
                .map((x) => `${x.label} ${d.diet[x.key]}`)
                .join(" · ")}
            </p>
          )}
          {showSides && Object.keys(d.sides).length > 0 && (
            <p>
              <span className="text-ink-3">Sides: </span>
              {(["bride", "groom", "both"] as const)
                .filter((k) => d.sides[k])
                .map((k) => `${k === "both" ? "Both" : k === "bride" ? "Bride's" : "Groom's"} ${d.sides[k]}`)
                .join(" · ")}
            </p>
          )}
        </div>
      )}

      {d ? (
        <>
          <button type="button" className="btn-quiet -mx-3 mt-2 self-start print:hidden" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
            <svg aria-hidden viewBox="0 0 20 20" className={`size-4 transition-transform ${open ? "rotate-90" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 5l5 5-5 5" />
            </svg>
            {open ? "Hide names" : `See who's coming (${d.yes.length + d.maybe.length})`}
          </button>
          <div id={listId} className={`${open ? "block" : "hidden"} mt-2 border-t border-line pt-3 print:block`}>
            <Names title="Coming" kind="yes" rows={d.yes} people />
            <Names title="Maybe" kind="maybe" rows={d.maybe} people />
            <Names title="Can't come" kind="no" rows={d.no} />
            <Names title="Not replied" kind="pending" rows={d.pending} />
          </div>
        </>
      ) : (
        <div className="skeleton mt-3 h-8 w-40" />
      )}
    </li>
  );
}

function Stat({ label, value, unit, sub, swatch }: { label: string; value: string; unit: string; sub?: string; swatch?: "yes" | "maybe" | "no" | "pending" }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-ink-2">
        {swatch && <Swatch kind={swatch} />}
        {label}
      </dt>
      <dd className="mt-0.5">
        <span className="text-lg font-semibold text-ink">{value}</span> <span className="text-xs text-ink-3">{unit}</span>
        {sub && <span className="block text-xs text-ink-3">{sub}</span>}
      </dd>
    </div>
  );
}

function Names({ title, kind, rows, people }: { title: string; kind: "yes" | "maybe" | "no" | "pending"; rows: Row[]; people?: boolean }) {
  if (!rows.length) return null;
  return (
    <div className="mb-3 last:mb-0">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-3">
        <Swatch kind={kind} /> {title} · {rows.length}
      </p>
      <ul className="mt-1 grid gap-x-6 sm:grid-cols-2 print:grid-cols-2">
        {rows.map(({ g, count }) => (
          <li key={g._id} className="flex items-baseline justify-between gap-3 border-b border-line/70 py-1.5 text-sm last:border-0">
            <span className="min-w-0 truncate text-ink">{g.name}</span>
            {people ? (
              <span className="num shrink-0 text-ink-2">
                {count} {g.rsvp?.diet ? <span className="text-ink-3">· {dietLabel(g.rsvp.diet)}</span> : null}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
