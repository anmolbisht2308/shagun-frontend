"use client";

import { useState } from "react";
import { EventMark } from "@/components/ui/Ornaments";
import type { EventKind } from "@/lib/api";
import { fromLocalInput, when } from "@/lib/format";
import type { Errors, EventDraft } from "./draft";
import { FieldError } from "./Fields";
import { KIND_LABEL, KINDS, PRESETS } from "./kinds";

const whenLocal = (v: string) => {
  try {
    return when(fromLocalInput(v));
  } catch {
    return v.replace("T", ", ");
  }
};

const newUid = () => `n${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/** The day of the last function (or the wedding), at the given hour: where a new function most likely goes. */
function suggestLocal(list: EventDraft[], hour: string) {
  const days = list.map((e) => e.local.slice(0, 10)).filter(Boolean).sort();
  return days.length ? `${days[days.length - 1]}T${hour}` : "";
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? <FieldError id={`${id}-err`}>{error}</FieldError> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

function EventCard({ ev, index, errors, open, onToggle, onChange, onRemove }: { ev: EventDraft; index: number; errors: Errors; open: boolean; onToggle: () => void; onChange: (patch: Partial<EventDraft>) => void; onRemove: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const id = (f: string) => `ev-${ev.uid}-${f}`;
  const err = (f: string) => errors[`${ev.uid}.${f}`];
  const hasErr = ["title", "local", "mapUrl"].some((f) => err(f));
  const input = (f: keyof EventDraft, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input
      id={id(f)}
      className={`field ${err(f) ? "border-no" : ""}`}
      value={ev[f] as string}
      onChange={(e) => onChange({ [f]: e.target.value })}
      aria-invalid={!!err(f) || undefined}
      aria-describedby={err(f) ? `${id(f)}-err` : undefined}
      {...extra}
    />
  );
  const changeKind = (kind: EventKind) => {
    // follow the kind with the usual names, unless the family typed their own
    const prev = PRESETS.find((p) => p.kind === ev.kind);
    const next = PRESETS.find((p) => p.kind === kind);
    const untouched = !ev.title.trim() || ev.title === prev?.title || ev.title === KIND_LABEL[ev.kind];
    onChange(untouched && next ? { kind, title: next.title, titleHi: next.titleHi } : untouched && kind !== "other" ? { kind, title: KIND_LABEL[kind] } : { kind });
  };

  return (
    <li className={`panel overflow-hidden ${hasErr ? "border-no" : ""}`}>
      <div className="flex items-center gap-3 p-3 sm:p-4">
        <EventMark kind={ev.kind} size={44} />
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id("body")} className="flex min-h-11 min-w-0 flex-1 flex-col items-start text-left">
          <span className="flex w-full items-baseline gap-2">
            <span className="truncate text-base font-semibold text-ink">{ev.title.trim() || "New function"}</span>
            {ev.titleHi.trim() && (
              <span lang="hi" className="hidden truncate font-serif text-ink-2 xs:inline">
                {ev.titleHi}
              </span>
            )}
          </span>
          <span className={`text-sm ${hasErr ? "font-medium text-no" : "text-ink-2"}`}>
            {hasErr ? "Needs a fix" : ev.local ? `${whenLocal(ev.local)}${ev.venue.trim() ? ` · ${ev.venue.trim()}` : ""}` : "Date not set"}
          </span>
        </button>
        <button type="button" onClick={onToggle} aria-label={open ? `Close ${ev.title || "function"}` : `Edit ${ev.title || "function"}`} className="btn-quiet shrink-0 px-2.5">
          <svg viewBox="0 0 20 20" className={`size-5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>
            <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {open && (
        <div id={id("body")} className="border-t border-line bg-paper/60 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={id("kind")} label="Kind of function">
              <select id={id("kind")} className="field" value={ev.kind} onChange={(e) => changeKind(e.target.value as EventKind)}>
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={id("local")} label="Date and time (IST)" error={err("local")}>
              {input("local", { type: "datetime-local", step: 300 })}
            </Field>
            <Field id={id("title")} label="Name on the card" error={err("title")}>
              {input("title", { maxLength: 60, placeholder: "Mehendi" })}
            </Field>
            <Field id={id("titleHi")} label="Name in Hindi">
              {input("titleHi", { maxLength: 60, placeholder: "मेहंदी", lang: "hi" })}
            </Field>
            <Field id={id("venue")} label="Venue">
              {input("venue", { maxLength: 120, placeholder: "The Krati Resort" })}
            </Field>
            <Field id={id("dress")} label="Dress code" hint="Optional, like “Shades of yellow”">
              {input("dress", { maxLength: 120, placeholder: "Traditional" })}
            </Field>
            <div className="sm:col-span-2">
              <Field id={id("address")} label="Address">
                {input("address", { maxLength: 240, placeholder: "Pilibhit Bypass Road, Bareilly 243122", autoComplete: "off" })}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id={id("mapUrl")} label="Google Maps link" error={err("mapUrl")} hint="In Google Maps, tap Share on the venue and paste the link here. Guests get a Directions button.">
                {input("mapUrl", { type: "url", inputMode: "url", maxLength: 500, placeholder: "https://maps.app.goo.gl/…" })}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field id={id("note")} label="Note for guests" hint="Optional. Shown under the function on the card.">
                <textarea id={id("note")} className="field min-h-20" maxLength={300} rows={2} placeholder="Baraat arrives at 8 PM; pheras after midnight" value={ev.note} onChange={(e) => onChange({ note: e.target.value })} />
              </Field>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
            {confirming ? (
              <div role="alert" className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md bg-no-soft px-3 py-2">
                <p className="text-sm font-medium text-no">Remove {ev.title.trim() || "this function"}? Guests&apos; replies for it go too, once you save.</p>
                <span className="flex gap-2">
                  <button type="button" onClick={() => setConfirming(false)} className="btn-ghost">
                    Keep it
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirming(false);
                      onRemove();
                    }}
                    className="btn bg-no text-white hover:bg-[#8f1e18]"
                  >
                    Remove
                  </button>
                </span>
              </div>
            ) : (
              <>
                <span className="mr-auto text-xs text-ink-3">Function {index + 1}</span>
                <button type="button" onClick={() => setConfirming(true)} className="btn-quiet text-no hover:bg-no-soft">
                  Remove function
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export function EventsEditor({ events, onChange, errors, serverError }: { events: EventDraft[]; onChange: (next: EventDraft[]) => void; errors: Errors; serverError?: string | null }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (uid: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(uid)) n.delete(uid);
      else n.add(uid);
      return n;
    });
  const add = (preset?: (typeof PRESETS)[number]) => {
    const uid = newUid();
    const ev: EventDraft = { uid, kind: preset?.kind ?? "other", title: preset?.title ?? "", titleHi: preset?.titleHi ?? "", local: suggestLocal(events, preset?.hour ?? "18:00"), venue: "", address: "", mapUrl: "", dress: "", note: "" };
    onChange([...events, ev]);
    setOpen((s) => new Set(s).add(uid));
    requestAnimationFrame(() => document.getElementById(`ev-${uid}-title`)?.scrollIntoView({ block: "center", behavior: "smooth" }));
  };
  const have = new Set(events.map((e) => e.kind));
  const full = events.length >= 20;

  return (
    <div>
      {serverError && (
        <p role="alert" className="mb-4 rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
          Couldn&apos;t save the functions: {serverError}
        </p>
      )}
      {events.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line-strong bg-card px-4 py-8 text-center">
          <p className="font-semibold text-ink">No functions yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-2">Add each one the guests are invited to. Tap a name below to start; the Hindi name is filled in for you.</p>
        </div>
      ) : (
        <ol className="grid gap-3">
          {events.map((ev, i) => (
            <EventCard
              key={ev.uid}
              ev={ev}
              index={i}
              errors={errors}
              open={open.has(ev.uid) || Object.keys(errors).some((k) => k.startsWith(`${ev.uid}.`))}
              onToggle={() => toggle(ev.uid)}
              onChange={(patch) => onChange(events.map((x) => (x.uid === ev.uid ? { ...x, ...patch } : x)))}
              onRemove={() => onChange(events.filter((x) => x.uid !== ev.uid))}
            />
          ))}
        </ol>
      )}

      <div className="mt-5">
        <p className="text-sm font-semibold text-ink">Add a function</p>
        {full ? (
          <p className="mt-1 text-sm text-ink-2">That&apos;s 20 functions, the most one card can hold.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.kind} type="button" onClick={() => add(p)} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors hover:border-kumkum hover:text-ink ${have.has(p.kind) ? "border-line bg-sunk text-ink-3" : "border-line-strong bg-card text-ink"}`}>
                <span aria-hidden className="text-kumkum">
                  +
                </span>
                {p.title}
              </button>
            ))}
            <button type="button" onClick={() => add()} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-card px-3.5 text-sm font-medium text-ink transition-colors hover:border-kumkum">
              <span aria-hidden className="text-kumkum">
                +
              </span>
              Something else
            </button>
          </div>
        )}
        <p className="hint mt-2">The list is put in date order when you save.</p>
      </div>
    </div>
  );
}
