"use client";

import { useId, useState } from "react";
import { api, ApiError, type Side, type Wedding } from "@/lib/api";
import { plural } from "@/lib/format";
import { useToast } from "@/components/Toast";
import { EventPicker, SidePicker, Stepper } from "./Sheet";
import { FREE_LIMIT, prettyPhone, SIDE_LABEL } from "./lib";

type Row = { name: string; phone?: string; group?: string; maxPeople?: number; duplicate: boolean };
type Preview = { rows: Row[]; skipped: string[]; willAdd: number; overLimit: boolean };
type Result = { added: number; duplicates: number; skipped: string[]; overLimit: number };

export const EXAMPLE = `# Lucknow family
Nani ji & Mama ji 98111 00001 x4
Chhote Mama, Mami ji - 98390 21457 (3)

# Papa's office
Verma uncle +91 98111 00006
Dr. & Mrs. Khanna 94150 66120 x2

Priya & Karan 99887 76655`;

const limitMsg = `The free plan covers ${FREE_LIMIT} invitations. To invite more families, Shagun Plus is coming soon.`;

/** "Paste your list": free text from notes, WhatsApp or Excel → a checked preview → the real import. */
export function ImportPanel({ wedding, existing, onDone, inSheet = false }: { wedding: Wedding; existing: number; onDone: (added: number) => void; inSheet?: boolean }) {
  const toast = useToast();
  const uid = useId();
  const [text, setText] = useState("");
  const [side, setSide] = useState<Side>(wedding.side);
  const [group, setGroup] = useState("");
  const [events, setEvents] = useState(() => wedding.events.map((e) => e.key));
  const [maxPeople, setMaxPeople] = useState(2);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState<"check" | "add" | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const body = (dryRun: boolean) => ({ text, side, group: group.trim() || undefined, events, maxPeople, dryRun });

  async function check() {
    if (!text.trim()) return setErr("Paste a few names first, one family per line.");
    if (events.length === 0) return setErr("Pick at least one function for these guests.");
    setBusy("check");
    setErr(null);
    try {
      const r = await api<Preview>(`/api/weddings/${wedding._id}/guests/import`, { body: body(true) });
      if (r.rows.length === 0) setErr("We couldn't find any names in that. Put one family per line, like “Sharma ji 98765 43210”.");
      else setPreview(r);
    } catch (x) {
      const e = x as ApiError;
      setErr(e.status === 402 ? limitMsg : e.message);
    } finally {
      setBusy(null);
    }
  }

  async function add() {
    setBusy("add");
    setErr(null);
    try {
      const r = await api<Result>(`/api/weddings/${wedding._id}/guests/import`, { body: body(false) });
      const extra = [r.duplicates && `${plural(r.duplicates, "duplicate")} left out`, r.overLimit && `${r.overLimit} over the free plan`].filter(Boolean).join(", ");
      toast(`Added ${plural(r.added, "invitation")}${extra ? ` (${extra})` : ""}`);
      setText("");
      setPreview(null);
      onDone(r.added);
    } catch (x) {
      const e = x as ApiError;
      setErr(e.status === 402 ? limitMsg : e.message);
    } finally {
      setBusy(null);
    }
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 100_000) return setErr("That file is too big. Paste up to a few hundred names at a time.");
    setText(await file.text());
    setPreview(null);
  }

  const allEvents = events.length === wedding.events.length;
  const defaultsLine = [SIDE_LABEL[side], group.trim() || null, allEvents ? "all functions" : plural(events.length, "function"), `up to ${maxPeople} each`].filter(Boolean).join(" · ");
  const dupes = preview?.rows.filter((r) => r.duplicate).length ?? 0;
  const room = Math.max(0, FREE_LIMIT - existing);

  if (preview)
    return (
      <div aria-live="polite">
        <div className={`rounded-lg p-4 ${preview.overLimit ? "bg-maybe-soft" : "bg-yes-soft"}`}>
          <p className="text-lg font-semibold">
            <span className="num">{preview.willAdd}</span> {preview.willAdd === 1 ? "invitation" : "invitations"} ready to add
          </p>
          <p className="mt-0.5 text-sm text-ink-2">
            {[dupes && `${plural(dupes, "number")} already on your list (left out)`, preview.skipped.length && `${plural(preview.skipped.length, "line")} we couldn't read`].filter(Boolean).join(" · ") || "Everything read cleanly."}
          </p>
          {preview.overLimit && wedding.plan === "free" && <p className="mt-2 text-sm font-medium text-maybe">{`The free plan covers ${FREE_LIMIT} invitations, so only the first ${preview.willAdd} will be added.`}</p>}
        </div>

        <p className="mt-4 text-sm text-ink-3">{defaultsLine}</p>
        <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-card">
          {preview.rows.map((r, i) => (
            <li key={i} className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-2.5 sm:grid sm:grid-cols-[minmax(0,1fr)_6.5rem_5rem_minmax(0,8rem)_7rem] ${r.duplicate ? "bg-sunk" : ""}`}>
              <span className={`min-w-0 basis-full truncate font-medium ${r.duplicate ? "text-ink-3 line-through" : ""}`}>{r.name}</span>
              <span className="num text-sm text-ink-2">{r.phone ? prettyPhone(r.phone) : <span className="text-ink-3">no number</span>}</span>
              <span className="num text-sm text-ink-2">
                {r.maxPeople ?? maxPeople} {(r.maxPeople ?? maxPeople) === 1 ? "person" : "people"}
              </span>
              <span className="truncate text-sm text-ink-3">{r.group ?? (group.trim() || "No group")}</span>
              <span className="sm:text-right">{r.duplicate && <span className="badge bg-maybe-soft text-maybe">Already on list</span>}</span>
            </li>
          ))}
        </ul>
        {preview.skipped.length > 0 && (
          <details className="mt-3 rounded-lg border border-line px-3 py-2 text-sm">
            <summary className="font-medium">Lines we skipped ({preview.skipped.length})</summary>
            <ul className="mt-2 space-y-1 text-ink-2">
              {preview.skipped.map((s, i) => (
                <li key={i} className="truncate font-mono text-xs">
                  {s}
                </li>
              ))}
            </ul>
            <p className="hint">These had no name we could read. Fix them in the list and check again.</p>
          </details>
        )}
        {err && (
          <p role="alert" className="mt-3 rounded-md bg-no-soft px-3 py-2 text-sm font-medium text-no">
            {err}
          </p>
        )}
        <div className={`mt-4 flex flex-wrap justify-end gap-2 ${inSheet ? "sticky bottom-0 -mx-4 -mb-4 border-t border-line bg-card px-4 py-3 sm:-mx-6 sm:-mb-5 sm:px-6" : ""}`}>
          <button type="button" className="btn-ghost" onClick={() => setPreview(null)} disabled={!!busy}>
            Back to the list
          </button>
          <button type="button" className="btn-kumkum" onClick={add} disabled={!!busy || preview.willAdd === 0}>
            {busy === "add" ? "Adding…" : `Add ${plural(preview.willAdd, "invitation")}`}
          </button>
        </div>
      </div>
    );

  return (
    <div>
      <label htmlFor={`${uid}-text`} className="label">
        Your list
      </label>
      <textarea
        id={`${uid}-text`}
        className="field min-h-56 font-mono text-[16px] leading-relaxed sm:min-h-64"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={EXAMPLE}
        spellCheck={false}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-3">One family per line. Phone numbers, “x4” or “(4)” for people, and “# Group” headings are picked up.</p>
        <div className="flex gap-1">
          <button type="button" className="btn-quiet min-h-9" onClick={() => setText(EXAMPLE)}>
            Use the example
          </button>
          <label className="btn-quiet min-h-9 cursor-pointer" htmlFor={`${uid}-file`}>
            Open a CSV
          </label>
          <input id={`${uid}-file`} type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={(e) => readFile(e.target.files?.[0])} />
        </div>
      </div>

      <details className="group mt-4 rounded-lg border border-line bg-paper">
        <summary className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
          <span>
            <span className="font-semibold">For everyone in this list</span>
            <span className="block text-ink-3">{defaultsLine}</span>
          </span>
          <span className="shrink-0 font-semibold text-kumkum group-open:hidden">Change</span>
          <span className="hidden shrink-0 font-semibold text-kumkum group-open:inline">Done</span>
        </summary>
        <div className="space-y-5 border-t border-line px-3 py-4">
          <SidePicker value={side} onChange={setSide} />
          <div>
            <label className="label" htmlFor={`${uid}-group`}>
              Group
            </label>
            <input id={`${uid}-group`} className="field" value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Used when the list has no # heading" maxLength={40} />
          </div>
          <EventPicker events={wedding.events} value={events} onChange={setEvents} idPrefix={`${uid}-ev`} />
          <div>
            <label className="label" htmlFor={`${uid}-max`}>
              Up to how many people each
            </label>
            <Stepper id={`${uid}-max`} value={maxPeople} onChange={setMaxPeople} />
            <p className="hint">A number on the line (x4, (4)) wins over this.</p>
          </div>
        </div>
      </details>

      {wedding.plan === "free" && room < 30 && <p className="mt-3 text-sm text-maybe">{room === 0 ? limitMsg : `${room} invitations left on the free plan.`}</p>}
      {err && (
        <p role="alert" className="mt-3 rounded-md bg-no-soft px-3 py-2 text-sm font-medium text-no">
          {err}
        </p>
      )}
      <div className={`mt-4 flex justify-end ${inSheet ? "sticky bottom-0 -mx-4 -mb-4 border-t border-line bg-card px-4 py-3 sm:-mx-6 sm:-mb-5 sm:px-6" : ""}`}>
        <button type="button" className="btn-kumkum w-full sm:w-auto" onClick={check} disabled={!!busy}>
          {busy === "check" ? "Reading your list…" : "Check the list"}
        </button>
      </div>
    </div>
  );
}
