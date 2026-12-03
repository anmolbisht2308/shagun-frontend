"use client";

import type { ReactNode } from "react";
import type { Settings } from "@/lib/api";
import type { DetailsDraft, Errors, PersonDraft } from "./draft";
import { FieldError, PhoneInput, Toggle } from "./Fields";
import { ThemePicker } from "./ThemePicker";

type Props = { d: DetailsDraft; set: (patch: Partial<DetailsDraft>) => void; errors: Errors };

function F({ id, label, error, hint, children, wide }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? <FieldError id={`${id}-err`}>{error}</FieldError> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

function PersonFields({ who, p, onChange, errors }: { who: "bride" | "groom"; p: PersonDraft; onChange: (p: PersonDraft) => void; errors: Errors }) {
  const label = who === "bride" ? "Bride" : "Groom";
  const err = errors[`${who}.name`];
  const id = (f: string) => `${who}-${f}`;
  const field = (f: keyof PersonDraft, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input id={id(f)} className={`field ${f === "name" && err ? "border-no" : ""}`} value={p[f]} onChange={(e) => onChange({ ...p, [f]: e.target.value })} {...extra} />
  );
  return (
    <fieldset className="rounded-lg border border-line bg-paper/60 p-4">
      <legend className="px-1 text-sm font-semibold text-ink">{label}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <F id={id("name")} label="Name" error={err}>
          {field("name", { maxLength: 60, placeholder: who === "bride" ? "Aditi" : "Rohan", "aria-invalid": !!err || undefined, "aria-describedby": err ? `${id("name")}-err` : undefined })}
        </F>
        <F id={id("nameHi")} label="Name in Hindi">
          {field("nameHi", { maxLength: 60, lang: "hi", placeholder: who === "bride" ? "अदिति" : "रोहन" })}
        </F>
        <F id={id("parents")} label="Parents' line" wide hint={who === "bride" ? "Like “Daughter of Smt. Meena & Shri Rajesh Saxena”" : "Like “Son of Smt. Kavita & Shri Anil Mehrotra”"}>
          {field("parents", { maxLength: 160 })}
        </F>
        <F id={id("parentsHi")} label="Parents' line in Hindi" wide>
          {field("parentsHi", { maxLength: 160, lang: "hi", placeholder: who === "bride" ? "सुपुत्री श्रीमती … एवं श्री …" : "सुपुत्र श्रीमती … एवं श्री …" })}
        </F>
      </div>
    </fieldset>
  );
}

export function CoupleSection({ d, set, errors }: Props) {
  const contacts = d.contacts;
  const setContact = (uid: string, patch: Partial<{ name: string; phone: string }>) => set({ contacts: contacts.map((c) => (c.uid === uid ? { ...c, ...patch } : c)) });
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <PersonFields who="bride" p={d.bride} onChange={(bride) => set({ bride })} errors={errors} />
        <PersonFields who="groom" p={d.groom} onChange={(groom) => set({ groom })} errors={errors} />
      </div>

      <div className="rounded-lg border border-line px-4">
        <Toggle id="invocation" label="Open with Shri Ganeshaya Namah" hint="Starts the card with Ganesh ji, as on a printed card." checked={d.invocation} onChange={(invocation) => set({ invocation })} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <F id="blessing" label="Blessing line" hint="The first lines guests read, before the names.">
          <textarea id="blessing" className="field min-h-24" rows={3} maxLength={400} value={d.blessing} onChange={(e) => set({ blessing: e.target.value })} />
        </F>
        <F id="blessingHi" label="Blessing line in Hindi">
          <textarea id="blessingHi" lang="hi" className="field min-h-24 font-serif" rows={3} maxLength={400} value={d.blessingHi} onChange={(e) => set({ blessingHi: e.target.value })} />
        </F>
        <F id="hosts" label="Invited by" hint="Who the invitation is from, like “Smt. Meena & Shri Rajesh Saxena and family”.">
          <textarea id="hosts" className="field min-h-20" rows={2} maxLength={240} value={d.hosts} onChange={(e) => set({ hosts: e.target.value })} />
        </F>
        <F id="hostsHi" label="Invited by, in Hindi">
          <textarea id="hostsHi" lang="hi" className="field min-h-20 font-serif" rows={2} maxLength={240} value={d.hostsHi} onChange={(e) => set({ hostsHi: e.target.value })} placeholder="समस्त … परिवार" />
        </F>
        <F id="hashtag" label="Wedding hashtag" hint="Optional. For photos on Instagram.">
          <input id="hashtag" className="field" maxLength={40} placeholder="#AditiKaRohan" value={d.hashtag} onChange={(e) => set({ hashtag: e.target.value.replace(/\s/g, "") })} />
        </F>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink">Who guests can call</h3>
        <p className="mt-0.5 text-sm text-ink-2">Up to four family members, shown on the card for anyone with a question.</p>
        <ul className="mt-3 grid gap-3">
          {contacts.map((c, i) => {
            const nErr = errors[`${c.uid}.name`];
            const pErr = errors[`${c.uid}.phone`];
            return (
              <li key={c.uid} className="grid gap-3 rounded-lg border border-line bg-paper/60 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                <div>
                  <label htmlFor={`${c.uid}-name`} className="label">
                    Name {i + 1}
                  </label>
                  <input id={`${c.uid}-name`} className={`field ${nErr ? "border-no" : ""}`} maxLength={60} placeholder="Varun (brother)" value={c.name} onChange={(e) => setContact(c.uid, { name: e.target.value })} aria-invalid={!!nErr || undefined} />
                  <FieldError>{nErr}</FieldError>
                </div>
                <div>
                  <label htmlFor={`${c.uid}-phone`} className="label">
                    Mobile
                  </label>
                  <PhoneInput id={`${c.uid}-phone`} autoComplete="off" value={c.phone} onChange={(phone) => setContact(c.uid, { phone })} invalid={!!pErr} />
                  <FieldError>{pErr}</FieldError>
                </div>
                <button type="button" onClick={() => set({ contacts: contacts.filter((x) => x.uid !== c.uid) })} className="btn-quiet justify-self-start text-no hover:bg-no-soft sm:mt-7" aria-label={`Remove ${c.name || `contact ${i + 1}`}`}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
        {contacts.length < 4 && (
          <button type="button" onClick={() => set({ contacts: [...contacts, { uid: `c${Date.now().toString(36)}`, name: "", phone: "" }] })} className="btn-ghost mt-3">
            <span aria-hidden className="text-kumkum">
              +
            </span>{" "}
            Add a contact
          </button>
        )}
      </div>
    </div>
  );
}

export function LookSection({ d, set }: Props) {
  return (
    <div className="grid gap-6">
      <ThemePicker value={d.theme} onChange={(theme) => set({ theme })} bride={d.bride.name.trim()} groom={d.groom.name.trim()} name="edit-theme" />
      <div>
        <p id="lang-label" className="label">
          The card opens in
        </p>
        <div role="group" aria-labelledby="lang-label" className="segmented">
          {(
            [
              ["en", "English"],
              ["hi", "हिंदी"],
            ] as const
          ).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={d.language === v} lang={v} onClick={() => set({ language: v })} className="seg min-h-10 px-5">
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const QUESTIONS: { k: keyof Settings; label: string; hint: string }[] = [
  { k: "askDiet", label: "Ask about food", hint: "Veg, Jain, non-veg or vegan. Totals go on the caterer's headcount." },
  { k: "askArrival", label: "Ask how they're arriving", hint: "Train, flight, car or bus, and when. So you can plan station and airport pickups." },
  { k: "askStay", label: "Ask if they need a room", hint: "How many rooms and nights. You can then give out rooms under Arrivals & rooms." },
  {
    k: "openRsvp",
    label: "Let anyone reply from the general link",
    hint: "When on, someone who opens the shared link (say, on the family WhatsApp group) can add their name and reply. They join your list marked as added themselves. Leave off if only people you invited by name should reply.",
  },
  { k: "showGuestCount", label: "Show the guest count", hint: "Show how many people have said yes so far." },
];

export function QuestionsSection({ d, set }: Props) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line px-4">
      {QUESTIONS.map((q) => (
        <Toggle key={q.k} id={`q-${q.k}`} label={q.label} hint={q.hint} checked={d.settings[q.k]} onChange={(v) => set({ settings: { ...d.settings, [q.k]: v } })} />
      ))}
    </div>
  );
}
