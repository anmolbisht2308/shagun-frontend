"use client";

import { useMemo, useState } from "react";
import { api, ApiError, downloadCsv, type Guest, type Side } from "@/lib/api";
import { plural } from "@/lib/format";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { EventChips, MarigoldTrio, StatusCell } from "./bits";
import { GuestSheet } from "./GuestSheet";
import { ImportPanel } from "./ImportPanel";
import { EventPicker, Sheet, SidePicker } from "./Sheet";
import { groupsOf, prettyPhone, SIDE_SHORT, stageOf, type Stage } from "./lib";
import { useGuests } from "./useGuests";

type Filters = { q: string; status: "all" | Stage | "waiting"; side: "all" | Side; group: string; event: string };
const NONE = "__none";
const EMPTY: Filters = { q: "", status: "all", side: "all", group: "all", event: "all" };

function matches(g: Guest, f: Filters) {
  if (f.q) {
    const q = f.q.toLowerCase().trim();
    const digits = q.replace(/\D/g, "");
    if (!g.name.toLowerCase().includes(q) && !(g.group ?? "").toLowerCase().includes(q) && !(digits.length >= 3 && (g.phone ?? "").includes(digits))) return false;
  }
  if (f.status !== "all") {
    const s = stageOf(g);
    if (f.status === "waiting" ? !(g.sentAt && !g.rsvp?.at) : s !== f.status) return false;
  }
  if (f.side !== "all" && g.side !== f.side) return false;
  if (f.group !== "all" && (f.group === NONE ? !!g.group?.trim() : g.group?.trim() !== f.group)) return false;
  if (f.event !== "all" && !g.events.includes(f.event)) return false;
  return true;
}

type Bulk = "events" | "group" | "side" | "delete" | null;

export function GuestList() {
  const { wedding } = useWedding();
  const toast = useToast();
  const { guests, setGuests, error, reload } = useGuests(wedding._id);
  const [rawF, setF] = useState<Filters>(EMPTY);
  const [sel, setSel] = useState<Set<string>>(() => new Set());
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const [importing, setImporting] = useState(false);
  const [bulk, setBulk] = useState<Bulk>(null);

  const all = useMemo(() => guests ?? [], [guests]);
  const groups = useMemo(() => groupsOf(all), [all]);
  // a group that no longer exists (everyone in it deleted or moved) stops filtering
  const f = useMemo(() => (rawF.group === "all" || rawF.group === NONE || groups.includes(rawF.group) ? rawF : { ...rawF, group: "all" }), [rawF, groups]);
  const shown = useMemo(() => all.filter((g) => matches(g, f)), [all, f]);
  const count = (patch: Partial<Filters>) => all.filter((g) => matches(g, { ...f, ...patch })).length;
  const selected = all.filter((g) => sel.has(g._id));
  const filtered = f.q !== "" || f.status !== "all" || f.side !== "all" || f.group !== "all" || f.event !== "all";

  const open = (g: Guest | "new") => {
    setSheetKey((k) => k + 1);
    setEditing(g);
  };
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allShownSelected = shown.length > 0 && shown.every((g) => sel.has(g._id));
  const toggleAll = () => setSel(allShownSelected ? new Set() : new Set(shown.map((g) => g._id)));

  async function exportCsv() {
    try {
      await downloadCsv(`/api/weddings/${wedding._id}/export.csv?type=guests`, `${wedding.slug}-guests.csv`);
    } catch (e) {
      toast((e as ApiError).message, "error");
    }
  }

  if (error && !guests)
    return (
      <div className="panel p-6 text-center">
        <p className="font-semibold">Couldn&apos;t load the guest list</p>
        <p className="mt-1 text-sm text-ink-2">{error}</p>
        <button type="button" className="btn-primary mt-4" onClick={reload}>
          Try again
        </button>
      </div>
    );

  if (!guests)
    return (
      <div aria-busy="true" aria-label="Loading guests">
        <div className="skeleton h-7 w-48" />
        <div className="skeleton mt-4 h-11 w-full" />
        <div className="mt-4 space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="skeleton h-16" />
          ))}
        </div>
      </div>
    );

  const people = all.reduce((s, g) => s + g.maxPeople, 0);
  const replied = all.filter((g) => g.rsvp?.at).length;

  const sheets = (
    <>
      {editing && (
        <GuestSheet
          key={sheetKey}
          wedding={wedding}
          guest={editing === "new" ? null : editing}
          groups={groups}
          open
          onClose={() => setEditing(null)}
          onSaved={(g, isNew) => setGuests((xs) => (isNew ? [...(xs ?? []), g] : (xs ?? []).map((x) => (x._id === g._id ? g : x))))}
          onDeleted={(id) => {
            setGuests((xs) => (xs ?? []).filter((x) => x._id !== id));
            setSel((s) => {
              const n = new Set(s);
              n.delete(id);
              return n;
            });
          }}
        />
      )}
      <Sheet open={importing} onClose={() => setImporting(false)} title="Paste your list" subtitle="From your notes, WhatsApp or Excel. We'll show you what we read before adding anyone." size="lg">
        <ImportPanel
          inSheet
          wedding={wedding}
          existing={all.length}
          onDone={() => {
            setImporting(false);
            reload();
          }}
        />
      </Sheet>
    </>
  );

  if (all.length === 0)
    return (
      <>
        <section className="panel mx-auto max-w-3xl p-5 sm:p-8">
          <div className="text-center">
            <MarigoldTrio className="mx-auto h-10 w-24" />
            <h2 className="page-title mt-3 text-[1.6rem] sm:text-[1.9rem]">Start with the list you already have</h2>
            <p className="mx-auto mt-2 max-w-lg text-ink-2">Paste it straight from your notes, a WhatsApp message or Excel. One family per line. We&apos;ll read the names, numbers and how many people, and show you before adding anyone.</p>
          </div>
          <div className="mt-6">
            <ImportPanel wedding={wedding} existing={0} onDone={() => reload()} />
          </div>
          <p className="mt-6 text-center text-sm text-ink-3">
            Or{" "}
            <button type="button" className="font-semibold text-kumkum underline-offset-2 hover:underline" onClick={() => open("new")}>
              add one family at a time
            </button>
          </p>
        </section>
        {sheets}
      </>
    );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="section-title">Guest list</h2>
          <p className="num text-sm text-ink-2">
            {plural(all.length, "invitation")} · up to {plural(people, "person", "people")} · {replied} replied
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-quiet hidden sm:inline-flex" onClick={exportCsv}>
            Download CSV
          </button>
          <button type="button" className="btn-ghost" onClick={() => setImporting(true)}>
            Paste your list
          </button>
          <button type="button" className="btn-kumkum" onClick={() => open("new")}>
            Add guest
          </button>
        </div>
      </div>

      {/* search + filters */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative sm:w-64 sm:shrink-0">
          <label htmlFor="guest-search" className="sr-only">
            Search guests
          </label>
          <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden>
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input id="guest-search" type="search" className="field min-h-10 pl-9" placeholder="Search names or numbers" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} autoComplete="off" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0" role="group" aria-label="Filters">
          <Filter label="Status" value={f.status} onChange={(v) => setF({ ...f, status: v as Filters["status"] })}>
            <option value="all">All statuses ({count({ status: "all" })})</option>
            {(["notsent", "sent", "opened", "replied"] as const).map((s) => (
              <option key={s} value={s}>
                {{ notsent: "Not sent", sent: "Sent, not opened", opened: "Opened, no reply", replied: "Replied" }[s]} ({count({ status: s })})
              </option>
            ))}
            <option value="waiting">Waiting for reply ({count({ status: "waiting" })})</option>
          </Filter>
          <Filter label="Side" value={f.side} onChange={(v) => setF({ ...f, side: v as Filters["side"] })}>
            <option value="all">Any side ({count({ side: "all" })})</option>
            <option value="bride">Bride&apos;s side ({count({ side: "bride" })})</option>
            <option value="groom">Groom&apos;s side ({count({ side: "groom" })})</option>
            <option value="both">Shared ({count({ side: "both" })})</option>
          </Filter>
          <Filter label="Group" value={f.group} onChange={(v) => setF({ ...f, group: v })}>
            <option value="all">All groups ({count({ group: "all" })})</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g} ({count({ group: g })})
              </option>
            ))}
            <option value={NONE}>No group ({count({ group: NONE })})</option>
          </Filter>
          <Filter label="Function" value={f.event} onChange={(v) => setF({ ...f, event: v })}>
            <option value="all">All functions ({count({ event: "all" })})</option>
            {wedding.events.map((e) => (
              <option key={e.key} value={e.key}>
                {e.title} ({count({ event: e.key })})
              </option>
            ))}
          </Filter>
          {filtered && (
            <button type="button" className="btn-quiet min-h-10 shrink-0 text-kumkum" onClick={() => setF(EMPTY)}>
              Clear
            </button>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {filtered ? `Showing ${shown.length} of ${all.length} invitations` : ""}
      </p>

      {shown.length === 0 ? (
        <div className="panel mt-4 p-8 text-center">
          <p className="font-semibold">No guests match</p>
          <p className="mt-1 text-sm text-ink-2">Try a different name or clear the filters.</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => setF(EMPTY)}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {filtered && (
            <p className="num mt-3 text-sm text-ink-3">
              Showing {shown.length} of {all.length}
            </p>
          )}

          {/* phones: cards */}
          <div className="mt-3 sm:hidden">
            <label className="flex min-h-10 items-center gap-2.5 px-1 text-sm font-medium text-ink-2">
              <input type="checkbox" className="h-5 w-5 accent-[#b0175f]" checked={allShownSelected} onChange={toggleAll} />
              Select all {shown.length}
            </label>
            <ul className="mt-1 space-y-2">
              {shown.map((g) => (
                <li key={g._id} className={`panel flex gap-3 p-3 ${sel.has(g._id) ? "border-kumkum ring-1 ring-kumkum" : ""}`}>
                  <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#b0175f]" checked={sel.has(g._id)} onChange={() => toggle(g._id)} aria-label={`Select ${g.name}`} />
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => open(g)}>
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0 font-semibold leading-snug">{g.name}</span>
                      <span className="num shrink-0 text-sm text-ink-2">{plural(g.maxPeople, "person", "people")}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-ink-3">
                      {[g.group, SIDE_SHORT[g.side], g.phone ? prettyPhone(g.phone) : "No number"].filter(Boolean).join(" · ")}
                    </span>
                    <span className="mt-2 block">
                      <EventChips guest={g} events={wedding.events} />
                    </span>
                    <span className="mt-2 block">
                      <StatusCell guest={g} compact />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* sm and up: table */}
          <div className="panel mt-3 hidden overflow-x-auto sm:block">
            <table className="w-full text-sm">
              <thead className="border-b border-line bg-paper text-left text-xs font-semibold uppercase tracking-wider text-ink-3">
                <tr>
                  <th scope="col" className="w-10 py-2.5 pl-3">
                    <input type="checkbox" className="h-4 w-4 accent-[#b0175f]" checked={allShownSelected} onChange={toggleAll} aria-label="Select all shown" />
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Name
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 lg:table-cell">
                    Group
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 md:table-cell">
                    Phone
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Functions
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    People
                  </th>
                  <th scope="col" className="px-3 py-2.5 pr-4">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((g) => (
                  <tr key={g._id} className={`cursor-pointer align-top transition-colors hover:bg-paper ${sel.has(g._id) ? "bg-kumkum-soft/50" : ""}`} onClick={() => open(g)}>
                    <td className="py-3 pl-3" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="h-4 w-4 accent-[#b0175f]" checked={sel.has(g._id)} onChange={() => toggle(g._id)} aria-label={`Select ${g.name}`} />
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" className="text-left font-semibold hover:text-kumkum" onClick={(e) => (e.stopPropagation(), open(g))}>
                        {g.name}
                      </button>
                      <p className="text-xs text-ink-3">
                        <span className="lg:hidden">{g.group ? `${g.group} · ` : ""}</span>
                        {SIDE_SHORT[g.side]}&apos;s side
                        <span className="md:hidden">{g.phone ? ` · ${prettyPhone(g.phone)}` : ""}</span>
                        {g.selfAdded ? " · added themselves" : ""}
                      </p>
                    </td>
                    <td className="hidden px-3 py-3 text-ink-2 lg:table-cell">{g.group || <span className="text-ink-3">—</span>}</td>
                    <td className="num hidden whitespace-nowrap px-3 py-3 text-ink-2 md:table-cell">{g.phone ? prettyPhone(g.phone) : <span className="text-ink-3">No number</span>}</td>
                    <td className="max-w-[16rem] px-3 py-3">
                      <EventChips guest={g} events={wedding.events} />
                    </td>
                    <td className="num px-3 py-3 text-right font-semibold">{g.maxPeople}</td>
                    <td className="px-3 py-3 pr-4">
                      <StatusCell guest={g} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-card shadow-pop" role="region" aria-label="Actions for selected guests">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:px-6">
            <p className="num shrink-0 text-sm font-semibold">{selected.length} selected</p>
            <button type="button" className="btn-quiet min-h-10 shrink-0 px-2 text-ink-3" onClick={() => setSel(new Set())}>
              Clear
            </button>
            <div className="no-scrollbar ml-auto flex gap-1.5 overflow-x-auto">
              <BulkButton onClick={() => runBulk("sent")}>Mark sent</BulkButton>
              <BulkButton onClick={() => setBulk("events")}>Functions</BulkButton>
              <BulkButton onClick={() => setBulk("group")}>Group</BulkButton>
              <BulkButton onClick={() => setBulk("side")}>Side</BulkButton>
              <BulkButton onClick={() => setBulk("delete")} danger>
                Delete
              </BulkButton>
            </div>
          </div>
        </div>
      )}

      {bulk && <BulkSheet key={bulk} kind={bulk} count={selected.length} groups={groups} events={wedding.events} onClose={() => setBulk(null)} onApply={(extra) => runBulk(bulk, extra)} />}
      {sheets}
    </>
  );

  async function runBulk(action: "sent" | "events" | "group" | "side" | "delete", extra: { events?: string[]; value?: string } = {}) {
    const ids = selected.map((g) => g._id);
    try {
      const r = await api<{ changed: number }>(`/api/weddings/${wedding._id}/guests/bulk`, { body: { ids, action, ...extra } });
      const n = action === "delete" ? r.changed : ids.length;
      toast(
        action === "delete"
          ? `Deleted ${plural(n, "invitation")}`
          : action === "sent"
            ? `Marked ${plural(n, "invitation")} as sent`
            : `Updated ${plural(n, "invitation")}`
      );
      setBulk(null);
      if (action === "delete") setSel(new Set());
      await reload();
    } catch (e) {
      toast((e as ApiError).message, "error");
    }
  }
}

function Filter({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const active = value !== "all";
  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-10 appearance-none rounded-md border bg-card py-1.5 pl-3 pr-8 text-[16px] font-medium sm:text-sm ${active ? "border-kumkum bg-kumkum-soft text-kumkum-deep" : "border-line-strong text-ink"}`}
      >
        {children}
      </select>
      <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-3" aria-hidden>
        <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </label>
  );
}

function BulkButton({ children, onClick, danger }: { children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`btn-ghost min-h-10 shrink-0 px-3 ${danger ? "text-no" : ""}`}>
      {children}
    </button>
  );
}

function BulkSheet({
  kind,
  count,
  groups,
  events,
  onClose,
  onApply,
}: {
  kind: Exclude<Bulk, null>;
  count: number;
  groups: string[];
  events: { key: string; title: string }[];
  onClose: () => void;
  onApply: (extra: { events?: string[]; value?: string }) => Promise<void>;
}) {
  const [ev, setEv] = useState<string[]>(() => events.map((e) => e.key));
  const [group, setGroup] = useState("");
  const [side, setSide] = useState<Side>("bride");
  const [busy, setBusy] = useState(false);
  const who = plural(count, "invitation");
  const title = { events: "Set functions", group: "Set group", side: "Set side", delete: `Delete ${who}?` }[kind];
  const go = async () => {
    setBusy(true);
    await onApply(kind === "events" ? { events: ev } : kind === "group" ? { value: group.trim() } : kind === "side" ? { value: side } : {});
    setBusy(false);
  };
  return (
    <Sheet
      open
      onClose={onClose}
      size="sm"
      title={title}
      subtitle={kind === "delete" ? undefined : `For the ${who} you picked`}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          {kind === "delete" ? (
            <button type="button" className="btn bg-no text-white hover:bg-[#8f1e18]" onClick={go} disabled={busy}>
              {busy ? "Deleting…" : `Delete ${who}`}
            </button>
          ) : (
            <button type="button" className="btn-kumkum" onClick={go} disabled={busy || (kind === "events" && ev.length === 0)}>
              {busy ? "Saving…" : "Apply"}
            </button>
          )}
        </>
      }
    >
      {kind === "delete" && <p className="text-ink-2">Their invitation links will stop working and any replies will be lost. This can&apos;t be undone.</p>}
      {kind === "events" && (
        <>
          <EventPicker events={events} value={ev} onChange={setEv} idPrefix="bulk-ev" />
          <p className="hint mt-3">This replaces the functions they were invited to.</p>
        </>
      )}
      {kind === "group" && (
        <div>
          <label className="label" htmlFor="bulk-group">
            Group
          </label>
          <input id="bulk-group" className="field" list="bulk-groups" value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Lucknow family" maxLength={40} autoFocus />
          <datalist id="bulk-groups">
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <p className="hint">Leave it empty to remove them from their group.</p>
        </div>
      )}
      {kind === "side" && <SidePicker value={side} onChange={setSide} />}
    </Sheet>
  );
}
