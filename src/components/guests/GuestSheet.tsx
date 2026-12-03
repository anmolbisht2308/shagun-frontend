"use client";

import { useState } from "react";
import { api, ApiError, type Guest, type Side, type Wedding } from "@/lib/api";
import { dateShort, when } from "@/lib/format";
import { inviteUrl } from "@/lib/site";
import { useToast } from "@/components/Toast";
import { EventPicker, Sheet, SidePicker, Stepper } from "./Sheet";
import { copyText, FREE_LIMIT, prettyPhone, stageOf, STAGE_LABEL } from "./lib";

type Form = { name: string; phone: string; side: Side; group: string; events: string[]; maxPeople: number; note: string };

const blank = (w: Wedding): Form => ({ name: "", phone: "", side: w.side, group: "", events: w.events.map((e) => e.key), maxPeople: 2, note: "" });
const fromGuest = (g: Guest): Form => ({ name: g.name, phone: g.phone ?? "", side: g.side, group: g.group ?? "", events: g.events, maxPeople: g.maxPeople, note: g.note ?? "" });

/** Add a new invitation, or edit one (with its reply shown read-only). Mount with a `key` so the form resets. */
export function GuestSheet({
  wedding,
  guest,
  groups,
  open,
  onClose,
  onSaved,
  onDeleted,
}: {
  wedding: Wedding;
  guest: Guest | null;
  groups: string[];
  open: boolean;
  onClose: () => void;
  onSaved: (g: Guest, isNew: boolean) => void;
  onDeleted: (id: string) => void;
}) {
  const toast = useToast();
  const [f, setF] = useState<Form>(() => (guest ? fromGuest(guest) : blank(wedding)));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const id = guest?._id ?? "new";

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Enter a name, like “Sharma ji & family”.");
    if (f.events.length === 0) return setErr("Pick at least one function they're invited to.");
    setBusy(true);
    setErr(null);
    const body = { name: f.name.trim(), phone: f.phone.trim() || (guest ? "" : undefined), side: f.side, group: f.group.trim(), events: f.events, maxPeople: f.maxPeople, note: f.note.trim() };
    try {
      if (guest) {
        const r = await api<{ guest: Guest }>(`/api/weddings/${wedding._id}/guests/${guest._id}`, { method: "PATCH", body });
        onSaved(r.guest, false);
        toast(`Saved ${r.guest.name}`);
      } else {
        const r = await api<{ guest: Guest }>(`/api/weddings/${wedding._id}/guests`, { method: "POST", body });
        onSaved(r.guest, true);
        toast(`Added ${r.guest.name}`);
      }
      onClose();
    } catch (x) {
      const e = x as ApiError;
      setErr(e.status === 402 ? `The free plan covers ${FREE_LIMIT} invitations. To invite more families, Shagun Plus is coming soon.` : e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!guest) return;
    setBusy(true);
    try {
      await api(`/api/weddings/${wedding._id}/guests/${guest._id}`, { method: "DELETE" });
      onDeleted(guest._id);
      toast(`Removed ${guest.name}`);
      onClose();
    } catch (x) {
      setErr((x as ApiError).message);
    } finally {
      setBusy(false);
    }
  }

  const link = guest ? inviteUrl(wedding.slug, guest.token) : "";
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={guest ? guest.name : "Add a guest"}
      subtitle={guest ? `${STAGE_LABEL[stageOf(guest)]}${guest.sentAt ? ` · sent ${dateShort(guest.sentAt)}` : ""}${guest.openedAt ? ` · opened ${guest.opens > 1 ? `${guest.opens} times` : "once"}` : ""}` : "One invitation per family or household."}
      footer={
        <>
          {guest && !confirmDelete && (
            <button type="button" className="btn-quiet mr-auto text-no" onClick={() => setConfirmDelete(true)} disabled={busy}>
              Delete
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form={`guest-form-${id}`} className="btn-kumkum" disabled={busy}>
            {busy ? "Saving…" : guest ? "Save changes" : "Add guest"}
          </button>
        </>
      }
    >
      {confirmDelete && guest && (
        <div role="alert" className="mb-5 rounded-lg border border-no/30 bg-no-soft p-4">
          <p className="font-semibold text-no">Delete {guest.name}?</p>
          <p className="mt-1 text-sm text-ink-2">Their invitation link will stop working{guest.rsvp?.at ? " and their reply will be lost" : ""}. This can&apos;t be undone.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn inline-flex bg-no text-white hover:bg-[#8f1e18]" onClick={remove} disabled={busy}>
              Yes, delete
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(false)}>
              Keep
            </button>
          </div>
        </div>
      )}

      {guest && <ReplyDetails guest={guest} wedding={wedding} />}

      <form id={`guest-form-${id}`} onSubmit={save} className="space-y-5" noValidate>
        <div>
          <label className="label" htmlFor={`g-name-${id}`}>
            Name on the invitation
          </label>
          <input id={`g-name-${id}`} className="field" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Sharma ji & family" maxLength={80} autoComplete="off" required />
          <p className="hint">However you&apos;d write it on the card: “Sharma ji & family”, “Priya & Karan”.</p>
        </div>
        <div>
          <label className="label" htmlFor={`g-phone-${id}`}>
            WhatsApp number
          </label>
          <input id={`g-phone-${id}`} className="field num" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="98765 43210" autoComplete="off" maxLength={20} />
          <p className="hint">Optional. Without a number you can still copy their link.</p>
        </div>
        <SidePicker value={f.side} onChange={(v) => set("side", v)} />
        <div>
          <label className="label" htmlFor={`g-group-${id}`}>
            Group
          </label>
          <input id={`g-group-${id}`} className="field" list={`g-groups-${id}`} value={f.group} onChange={(e) => set("group", e.target.value)} placeholder="Lucknow family, Papa's office…" maxLength={40} autoComplete="off" />
          <datalist id={`g-groups-${id}`}>
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        </div>
        <EventPicker events={wedding.events} value={f.events} onChange={(v) => set("events", v)} idPrefix={`g-ev-${id}`} />
        <div>
          <label className="label" htmlFor={`g-max-${id}`}>
            Up to how many people
          </label>
          <Stepper id={`g-max-${id}`} value={f.maxPeople} onChange={(v) => set("maxPeople", v)} />
          <p className="hint">They can reply for up to this many from their family.</p>
        </div>
        <div>
          <label className="label" htmlFor={`g-note-${id}`}>
            Private note
          </label>
          <textarea id={`g-note-${id}`} className="field min-h-20" value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Call before sending. Bring sweets from Lucknow." maxLength={200} />
          <p className="hint">Only your family sees this.</p>
        </div>
        {err && (
          <p role="alert" className="rounded-md bg-no-soft px-3 py-2 text-sm font-medium text-no">
            {err}
          </p>
        )}
      </form>

      {guest && (
        <div className="mt-6 rounded-lg bg-sunk p-3">
          <p className="eyebrow">Their personal link</p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate text-sm text-ink-2">{link}</code>
            <button type="button" className="btn-ghost min-h-9 px-3" onClick={async () => ((await copyText(link)) ? toast("Link copied") : toast("Couldn't copy. Long-press the link instead.", "error"))}>
              Copy
            </button>
          </div>
          {guest.phone && <p className="hint">Saved number: {prettyPhone(guest.phone)}</p>}
        </div>
      )}
    </Sheet>
  );
}

const DIET: Record<string, string> = { veg: "Vegetarian", jain: "Jain", nonveg: "Non-veg", vegan: "Vegan", none: "No preference" };
const MODE: Record<string, string> = { car: "By car", train: "By train", flight: "By flight", bus: "By bus", local: "Local, no travel" };

/** Read-only view of what the guest replied. */
function ReplyDetails({ guest, wedding }: { guest: Guest; wedding: Wedding }) {
  const r = guest.rsvp;
  if (!r?.at)
    return (
      <div className="mb-6 rounded-lg border border-dashed border-line-strong px-4 py-3 text-sm text-ink-2">
        {guest.openedAt ? "They've opened the invitation but haven't replied yet." : guest.sentAt ? "Sent. They haven't opened it yet." : "Not sent yet. Send it from the Send tab."}
      </div>
    );
  const a = r.arrival;
  return (
    <section aria-labelledby={`reply-${guest._id}`} className="mb-6 rounded-lg border border-line bg-paper p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={`reply-${guest._id}`} className="font-semibold">
          Their reply
        </h3>
        <span className="text-xs text-ink-3">{when(r.at)}</span>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {wedding.events
          .filter((e) => guest.events.includes(e.key))
          .map((e) => {
            const x = r.events.find((y) => y.key === e.key);
            return (
              <li key={e.key} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{e.title}</span>
                {x ? (
                  <span className={`badge ${x.status === "yes" ? "bg-yes-soft text-yes" : x.status === "maybe" ? "bg-maybe-soft text-maybe" : "bg-no-soft text-no"}`}>
                    {x.status === "yes" ? `Coming · ${x.count}` : x.status === "maybe" ? `Maybe · ${x.count}` : "Not coming"}
                  </span>
                ) : (
                  <span className="badge">No answer</span>
                )}
              </li>
            );
          })}
      </ul>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {r.diet && (
          <>
            <dt className="text-ink-3">Food</dt>
            <dd>{DIET[r.diet] ?? r.diet}</dd>
          </>
        )}
        {(a?.mode || a?.at) && (
          <>
            <dt className="text-ink-3">Arriving</dt>
            <dd>
              {[a.mode && MODE[a.mode], a.from && `from ${a.from}`, a.detail, a.at && when(a.at)].filter(Boolean).join(", ")}
              {a.pickup ? <span className="badge ml-1.5 bg-info-soft text-info">Needs pickup</span> : null}
            </dd>
          </>
        )}
        {r.stay?.need && (
          <>
            <dt className="text-ink-3">Stay</dt>
            <dd>
              {r.stay.rooms || 1} room{(r.stay.rooms || 1) > 1 ? "s" : ""}
              {r.stay.nights ? `, ${r.stay.nights} night${r.stay.nights > 1 ? "s" : ""}` : ""}
            </dd>
          </>
        )}
      </dl>
      {r.message && <blockquote className="mt-3 border-l-2 border-gold pl-3 font-serif text-ink-2">“{r.message}”</blockquote>}
    </section>
  );
}
