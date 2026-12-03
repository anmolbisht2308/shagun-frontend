"use client";

import { useMemo, useRef, useState } from "react";
import { api, type ApiError, type Guest, type Summary } from "@/lib/api";
import { coupleName, dateShort, inr, plural, when, whatsapp } from "@/lib/format";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { SIDE_LABEL, useApi } from "./data";
import { CsvButton, Empty, LoadError, SectionHead, StatTile, TilesSkeleton } from "./ui";

const CHIPS = [1100, 2100, 5100, 11000, 21000];
const hasShagun = (g: Guest) => !!g.shagun && (!!g.shagun.amount || !!g.shagun.gift);

/* The shagun register: the notebook a trusted uncle keeps at the wedding, plus thank-you notes and blessings. */
export function ShagunRegister() {
  const { wedding } = useWedding();
  const id = wedding._id;
  const summary = useApi<Summary>(`/api/weddings/${id}/summary`);
  const guests = useApi<{ items: Guest[] }>(`/api/weddings/${id}/guests`);
  const [editing, setEditing] = useState<Guest | null>(null);
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);
  const s = summary.data;
  const list = guests.data?.items ?? null;
  // totals from the loaded list, so they move the moment an entry is saved or cleared
  const totals = list
    ? { total: list.filter(hasShagun).reduce((n, g) => n + (g.shagun?.amount ?? 0), 0), entries: list.filter(hasShagun).length, gifts: list.filter((g) => hasShagun(g) && g.shagun?.gift).length }
    : s?.shagun;

  const saved = (g: Guest) => {
    guests.setData((d) => (d ? { items: d.items.map((x) => (x._id === g._id ? g : x)) } : d));
    void summary.reload();
  };
  const edit = (g: Guest) => {
    setEditing(g);
    setFormKey((k) => k + 1);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (summary.error) return <LoadError message={summary.error} retry={summary.reload} />;

  return (
    <div className="space-y-10">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-ink sm:text-[1.75rem]">Shagun register</h2>
            <p className="text-sm text-ink-2">The envelopes and gifts, noted as they come in. Only your family can see this.</p>
          </div>
          <CsvButton weddingId={id} type="shagun" filename={`${wedding.slug}-shagun.csv`} label="Export CSV" />
        </div>
        <div className="mt-4">
          {!totals ? (
            <TilesSkeleton n={3} />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatTile className="col-span-2 sm:col-span-1" label="Shagun received" value={inr(totals.total)} sub="as noted in the register" />
              <StatTile label="Entries" value={totals.entries} sub="families who gave" />
              <StatTile label="Gifts" value={totals.gifts} sub="besides envelopes" />
            </div>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_1fr]">
        <div ref={formRef} className="scroll-mt-20 lg:sticky lg:top-20">
          {list ? (
            <EntryForm key={formKey} guests={list} initial={editing} onSaved={saved} onCancelEdit={() => {
              setEditing(null);
              setFormKey((k) => k + 1);
            }} />
          ) : (
            <div className="skeleton h-96" />
          )}
        </div>
        <Register guests={list} onEdit={edit} onSaved={saved} />
      </div>

      {list && <ThankYous guests={list} />}
      <Blessings s={s} />
    </div>
  );
}

/* ---------------- fast entry (wedding night, on a phone) ---------------- */
function EntryForm({ guests, initial, onSaved, onCancelEdit }: { guests: Guest[]; initial: Guest | null; onSaved: (g: Guest) => void; onCancelEdit: () => void }) {
  const { wedding } = useWedding();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [who, setWho] = useState<Guest | null>(initial);
  const [amount, setAmount] = useState(initial?.shagun?.amount ? String(initial.shagun.amount) : "");
  const [gift, setGift] = useState(initial?.shagun?.gift ?? "");
  const [note, setNote] = useState(initial?.shagun?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return guests
      .filter((g) => g.name.toLowerCase().includes(t) || (g.group ?? "").toLowerCase().includes(t))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(t)) - Number(!b.name.toLowerCase().startsWith(t)) || a.name.localeCompare(b.name))
      .slice(0, 6);
  }, [q, guests]);

  const n = Number(amount.replace(/\D/g, "")) || 0;

  function pick(g: Guest) {
    setWho(g);
    setQ("");
    setAmount(g.shagun?.amount ? String(g.shagun.amount) : "");
    setGift(g.shagun?.gift ?? "");
    setNote(g.shagun?.note ?? "");
    requestAnimationFrame(() => amountRef.current?.focus());
  }

  function reset() {
    setWho(null);
    setAmount("");
    setGift("");
    setNote("");
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!who) return;
    if (!n && !gift.trim()) {
      toast("Add an amount or a gift", "error");
      return;
    }
    setBusy(true);
    try {
      const r = await api<{ guest: Guest }>(`/api/weddings/${wedding._id}/guests/${who._id}`, {
        method: "PATCH",
        body: { shagun: { amount: n || null, gift: gift.trim() || undefined, note: note.trim() || undefined } },
      });
      onSaved(r.guest);
      const line = `${[n ? inr(n) : null, gift.trim() || null].filter(Boolean).join(" and ")} from ${who.name} saved`;
      setMsg(line);
      toast(line);
      if (initial) onCancelEdit();
      else reset();
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="panel p-4 sm:p-5" aria-labelledby="entry-h">
      <h3 id="entry-h" className="section-title">
        {initial ? "Change entry" : "Note a shagun"}
      </h3>
      <p className="sr-only" aria-live="polite">
        {msg}
      </p>

      {!who ? (
        <div className="mt-3">
          <label className="label" htmlFor="sg-search">
            Who gave it?
          </label>
          <input
            id="sg-search"
            ref={searchRef}
            className="field"
            type="search"
            autoComplete="off"
            placeholder="Type a name: Sharma, Nani ji…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (matches[0]) pick(matches[0]);
              }
            }}
            aria-controls="sg-matches"
          />
          {q.trim() && (
            <ul id="sg-matches" className="mt-2 divide-y divide-line overflow-hidden rounded-md border border-line" aria-label="Matching guests">
              {matches.length === 0 ? (
                <li className="px-3 py-3 text-sm text-ink-3">No one by that name. Add them on the Guests tab first.</li>
              ) : (
                matches.map((g) => (
                  <li key={g._id}>
                    <button type="button" className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-sunk" onClick={() => pick(g)}>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-ink">{g.name}</span>
                        <span className="block truncate text-xs text-ink-3">{[g.group, SIDE_LABEL[g.side]].filter(Boolean).join(" · ")}</span>
                      </span>
                      {hasShagun(g) && <span className="badge shrink-0">{g.shagun?.amount ? inr(g.shagun.amount) : "Gift"} noted</span>}
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-md bg-sunk px-3 py-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{who.name}</p>
            <p className="truncate text-xs text-ink-3">{[who.group, SIDE_LABEL[who.side]].filter(Boolean).join(" · ")}</p>
          </div>
          {!initial && (
            <button type="button" className="btn-quiet shrink-0 text-ink-2" onClick={reset}>
              Change
            </button>
          )}
        </div>
      )}
      {who && hasShagun(who) && !initial && <p className="mt-2 text-xs text-gold-ink">Already noted: {[who.shagun?.amount ? inr(who.shagun.amount) : null, who.shagun?.gift].filter(Boolean).join(" and ")}. Saving replaces it.</p>}

      <fieldset className="mt-4" disabled={!who}>
        <label className="label" htmlFor="sg-amount">
          Amount
        </label>
        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-lg text-ink-2">
            ₹
          </span>
          <input
            id="sg-amount"
            ref={amountRef}
            className="field num pl-8 text-lg font-semibold"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={n ? n.toLocaleString("en-IN") : ""}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 8))}
          />
        </div>
        <div className="no-scrollbar -mx-1 mt-2 flex flex-wrap gap-1.5 px-1" role="group" aria-label="Common amounts">
          {CHIPS.map((c) => (
            <button key={c} type="button" aria-pressed={n === c} onClick={() => setAmount(String(c))} className="num min-h-10 rounded-full border border-line-strong bg-card px-3 text-sm font-semibold text-ink transition-colors hover:bg-sunk aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
              {inr(c)}
            </button>
          ))}
        </div>

        <label className="label mt-4" htmlFor="sg-gift">
          Gift <span className="font-normal text-ink-3">(optional)</span>
        </label>
        <input id="sg-gift" className="field" value={gift} maxLength={120} placeholder="Silver coin, saree, dinner set…" onChange={(e) => setGift(e.target.value)} />

        <label className="label mt-4" htmlFor="sg-note">
          Note <span className="font-normal text-ink-3">(optional)</span>
        </label>
        <input id="sg-note" className="field" value={note} maxLength={200} placeholder="Given at the reception, with Mama ji" onChange={(e) => setNote(e.target.value)} />
      </fieldset>

      <div className="mt-5 flex gap-2">
        {initial && (
          <button type="button" className="btn-ghost" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-kumkum min-h-12 flex-1 text-base" disabled={!who || busy || (!n && !gift.trim())}>
          {busy ? "Saving…" : who ? `Save${n ? ` ${inr(n)}` : ""}` : "Pick a name first"}
        </button>
      </div>
    </form>
  );
}

/* ---------------- the register ---------------- */
function Register({ guests, onEdit, onSaved }: { guests: Guest[] | null; onEdit: (g: Guest) => void; onSaved: (g: Guest) => void }) {
  const [side, setSide] = useState<"all" | "bride" | "groom" | "both">("all");
  const [group, setGroup] = useState("");
  const entries = useMemo(
    () => (guests ?? []).filter(hasShagun).sort((a, b) => new Date(b.shagun?.at ?? 0).getTime() - new Date(a.shagun?.at ?? 0).getTime()),
    [guests]
  );
  const sides = (["bride", "groom", "both"] as const).filter((k) => entries.some((g) => g.side === k));
  const groups = [...new Set(entries.map((g) => g.group).filter(Boolean) as string[])].sort();
  const shown = entries.filter((g) => (side === "all" || g.side === side) && (!group || g.group === group));
  const total = shown.reduce((n, g) => n + (g.shagun?.amount ?? 0), 0);

  return (
    <section aria-labelledby="reg-h" className="min-w-0">
      <SectionHead id="reg-h" title="The register" sub={guests ? `${plural(shown.length, "entry", "entries")} · ${inr(total)}${shown.length !== entries.length ? " in this view" : ""}` : undefined} />
      {entries.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {sides.length > 1 && (
            <div className="segmented" role="group" aria-label="Side">
              {(["all", ...sides] as const).map((k) => (
                <button key={k} type="button" className="seg" aria-pressed={side === k} onClick={() => setSide(k)}>
                  {k === "all" ? "All" : k === "both" ? "Both" : k === "bride" ? "Bride's side" : "Groom's side"}
                </button>
              ))}
            </div>
          )}
          {groups.length > 1 && (
            <div className="w-full xs:w-56">
              <label htmlFor="sg-group" className="sr-only">
                Group
              </label>
              <select id="sg-group" className="field" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">All groups</option>
                {groups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
      {!guests ? (
        <div className="space-y-2">
          <div className="skeleton h-16" />
          <div className="skeleton h-16" />
          <div className="skeleton h-16" />
        </div>
      ) : entries.length === 0 ? (
        <Empty title="Nothing noted yet">On the wedding night, note each envelope as it comes in. Search the name, tap the amount, save.</Empty>
      ) : shown.length === 0 ? (
        <p className="rounded-md bg-sunk px-4 py-3 text-sm text-ink-2">No entries for this filter.</p>
      ) : (
        <ul className="panel divide-y divide-line" aria-live="polite">
          {shown.map((g) => (
            <EntryRow key={g._id} g={g} onEdit={onEdit} onSaved={onSaved} />
          ))}
        </ul>
      )}
    </section>
  );
}

function EntryRow({ g, onEdit, onSaved }: { g: Guest; onEdit: (g: Guest) => void; onSaved: (g: Guest) => void }) {
  const { wedding } = useWedding();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  async function clear() {
    setBusy(true);
    try {
      const r = await api<{ guest: Guest }>(`/api/weddings/${wedding._id}/guests/${g._id}`, { method: "PATCH", body: { shagun: null } });
      onSaved(r.guest);
      toast(`Entry for ${g.name} cleared`);
    } catch (err) {
      toast((err as ApiError).message, "error");
      setBusy(false);
    }
  }
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{g.name}</p>
          <p className="text-xs text-ink-3">
            {[g.group, SIDE_LABEL[g.side], g.shagun?.at ? when(g.shagun.at) : null].filter(Boolean).join(" · ")}
          </p>
        </div>
        <p className="num shrink-0 text-lg font-semibold text-ink">{g.shagun?.amount ? inr(g.shagun.amount) : "—"}</p>
      </div>
      {(g.shagun?.gift || g.shagun?.note) && (
        <p className="mt-1 text-sm text-ink-2">
          {g.shagun?.gift && <span className="badge mr-2 bg-gold-soft text-gold-ink">Gift: {g.shagun.gift}</span>}
          {g.shagun?.note}
        </p>
      )}
      {confirm ? (
        <div className="mt-2 flex flex-wrap items-center justify-end gap-2 rounded-md bg-no-soft px-3 py-2 text-sm" role="alert">
          <span className="mr-auto text-ink">Clear this entry?</span>
          <button type="button" className="btn-quiet" onClick={() => setConfirm(false)}>
            Keep
          </button>
          <button type="button" className="btn bg-no text-white hover:bg-[#8f1e18]" onClick={clear} disabled={busy}>
            {busy ? "Clearing…" : "Clear entry"}
          </button>
        </div>
      ) : (
        <div className="-mx-3 -mb-2 mt-1 flex gap-1">
          <button type="button" className="btn-quiet text-ink-2" onClick={() => onEdit(g)} aria-label={`Edit entry for ${g.name}`}>
            Edit
          </button>
          <button type="button" className="btn-quiet text-ink-2" onClick={() => setConfirm(true)} aria-label={`Clear entry for ${g.name}`}>
            Clear
          </button>
        </div>
      )}
    </li>
  );
}

/* ---------------- thank-you notes ---------------- */
function ThankYous({ guests }: { guests: Guest[] }) {
  const { wedding } = useWedding();
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const givers = guests.filter(hasShagun).sort((a, b) => a.name.localeCompare(b.name));
  if (!givers.length) return null;
  const from = wedding.hosts?.trim() || coupleName(wedding);
  const message = (g: Guest) =>
    `Dear ${g.name},\n\nThank you so much for your blessings${g.shagun?.gift ? ` and the lovely ${g.shagun.gift.toLowerCase()}` : ""} for ${coupleName(wedding)}'s wedding. Having you with us meant a great deal to the whole family.\n\nWith love,\n${from}`;
  return (
    <section aria-labelledby="ty-h">
      <SectionHead id="ty-h" title="Thank-you notes" sub="A message for each family, ready in WhatsApp. It doesn't mention the amount. Read it, change it if you like, and send." />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {givers.map((g) => (
          <li key={g._id} className="panel flex items-center justify-between gap-3 p-3 pl-4">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{g.name}</p>
              <p className="truncate text-xs text-ink-3">{[g.shagun?.amount ? inr(g.shagun.amount) : null, g.shagun?.gift].filter(Boolean).join(" · ")}</p>
            </div>
            <a
              href={whatsapp(message(g), g.phone)}
              target="_blank"
              rel="noreferrer"
              className="btn-whatsapp shrink-0 px-3"
              aria-label={`Open WhatsApp with a thank-you for ${g.name}`}
              onClick={() => setOpened((s) => new Set(s).add(g._id))}
            >
              {opened.has(g._id) ? "Opened ✓" : "Say thanks"}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- blessings wall ---------------- */
function Blessings({ s }: { s: Summary | null }) {
  return (
    <section aria-labelledby="blessings-h" id="blessings" className="scroll-mt-20">
      <SectionHead id="blessings-h" title="Blessings" sub="What families wrote for the couple when they replied." />
      {!s ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
        </div>
      ) : s.blessings.length === 0 ? (
        <Empty title="No blessings yet">When families reply to the invitation they can leave a few words for the couple. They&rsquo;ll be kept here.</Empty>
      ) : (
        <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {s.blessings.map((b, i) => (
            <li key={b.name + b.at} className="rise mb-4 break-inside-avoid rounded-lg border border-gold/40 bg-gold-soft/50 px-5 py-4" style={{ ["--d" as string]: `${Math.min(i, 8) * 60}ms` }}>
              <span aria-hidden className="block font-serif text-3xl leading-none text-gold">
                &ldquo;
              </span>
              <p className="font-serif text-lg leading-relaxed text-ink">{b.message}</p>
              <p className="mt-3 text-sm font-semibold text-ink-2">{b.name}</p>
              <p className="text-xs text-ink-3">{dateShort(b.at)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
