"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, type Diet, type Rsvp, type WEvent } from "@/lib/api";
import { dateShort, fromLocalInput, time, toLocalInput, when } from "@/lib/format";
import { useToast } from "@/components/Toast";
import { COPY, cityOf, coupleLine, eventTitle, mainEvent, type Copy, type Lang, type Mode, type PublicWedding, type Status } from "./copy";
import { Choices, Q, StatusBadge, StatusPicker, Stepper } from "./RsvpBits";

export type RsvpPayload = {
  events: { key: string; status: Status; count: number }[];
  diet?: Diet;
  message?: string;
  arrival?: { mode?: Mode; at?: string; from?: string; detail?: string; pickup?: boolean };
  stay?: { need: boolean; rooms: number; nights: number };
};
export type OpenPayload = RsvpPayload & { name: string; phone: string; people: number };

type StepKey = "you" | "events" | "details" | "blessing" | "review";

type Draft = {
  events: Record<string, { status?: Status; count: number }>;
  diet?: Diet;
  mode?: Mode;
  at: string;
  from: string;
  detail: string;
  pickup?: boolean;
  stayNeed?: boolean;
  rooms: number;
  nights: number;
  message: string;
  name: string;
  phone: string;
  people: number;
};

const cleanPhone = (p: string) => p.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
const phoneOk = (p: string) => /^[6-9]\d{9}$/.test(cleanPhone(p));
const needsPickup = (m?: Mode) => m === "train" || m === "flight" || m === "bus";

function initDraft(events: WEvent[], max: number, r?: Rsvp): Draft {
  const prev = new Map((r?.events ?? []).map((e) => [e.key, e]));
  return {
    events: Object.fromEntries(events.map((e) => [e.key, { status: prev.get(e.key)?.status, count: Math.min(max, Math.max(1, prev.get(e.key)?.count || max)) }])),
    diet: r?.diet,
    mode: r?.arrival?.mode,
    at: r?.arrival?.at ? toLocalInput(r.arrival.at) : "",
    from: r?.arrival?.from ?? "",
    detail: r?.arrival?.detail ?? "",
    pickup: r?.arrival?.mode ? r.arrival.pickup : undefined,
    stayNeed: r?.stay && (r.stay.need || r.events?.length) ? r.stay.need : undefined,
    rooms: r?.stay?.rooms || 1,
    nights: r?.stay?.nights || 1,
    message: r?.message ?? "",
    name: "",
    phone: "",
    people: 2,
  };
}

/** The reply, one question at a time: (who you are), the functions, travel and stay, a blessing, then a review. */
export function RsvpFlow({
  mode,
  wedding,
  events,
  maxPeople,
  initial,
  lang,
  onSubmit,
  onCancel,
}: {
  mode: "guest" | "open";
  wedding: PublicWedding;
  events: WEvent[];
  maxPeople: number;
  initial?: Rsvp;
  lang: Lang;
  onSubmit: (p: RsvpPayload | OpenPayload) => Promise<void>;
  onCancel?: () => void;
}) {
  const t = COPY[lang];
  const toast = useToast();
  const [d, setD] = useState<Draft>(() => initDraft(events, mode === "open" ? 2 : maxPeople, initial));
  const [step, setStep] = useState<StepKey>(mode === "open" ? "you" : "events");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<{ name?: string; phone?: string }>({});
  const top = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const max = mode === "open" ? d.people : maxPeople;
  const s = wedding.settings;
  const anyComing = events.some((e) => d.events[e.key]?.status && d.events[e.key].status !== "no");
  const askDetails = anyComing && (s.askDiet || s.askArrival || s.askStay);
  const steps: StepKey[] = [...(mode === "open" ? (["you"] as const) : []), "events", ...(askDetails ? (["details"] as const) : []), "blessing", "review"];
  const idx = Math.max(0, steps.indexOf(step));
  const city = cityOf(mainEvent(events));

  useEffect(() => {
    if (!moved.current) return;
    head.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [step]);

  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const setEvent = (key: string, patch: Partial<Draft["events"][string]>) => setD((x) => ({ ...x, events: { ...x.events, [key]: { ...x.events[key], ...patch } } }));
  const go = (k: StepKey) => {
    moved.current = true;
    setError(null);
    setStep(k);
  };

  const validate = (k: StepKey) => {
    if (k === "you") {
      const fe = { name: d.name.trim() ? undefined : t.nameNeeded, phone: phoneOk(d.phone) ? undefined : t.phoneNeeded };
      setFieldErr(fe);
      return !fe.name && !fe.phone;
    }
    if (k === "events") {
      setTried(true);
      return events.every((e) => d.events[e.key]?.status);
    }
    return true;
  };

  const next = () => {
    if (!validate(step)) {
      if (step === "events") setError(t.pickAll);
      return;
    }
    go(steps[Math.min(idx + 1, steps.length - 1)]);
  };

  const payload = (): RsvpPayload | OpenPayload => {
    const base: RsvpPayload = {
      events: events.map((e) => {
        const x = d.events[e.key];
        const status = x.status ?? "no";
        return { key: e.key, status, count: status === "no" ? 0 : Math.min(x.count, max) };
      }),
      message: d.message.trim() || undefined,
    };
    if (anyComing && s.askDiet && d.diet) base.diet = d.diet;
    if (anyComing && s.askArrival && d.mode) {
      const far = d.mode !== "local";
      base.arrival = {
        mode: d.mode,
        at: far && d.at ? fromLocalInput(d.at) : undefined,
        from: far ? d.from.trim() || undefined : undefined,
        detail: d.mode === "train" || d.mode === "flight" ? d.detail.trim() || undefined : undefined,
        pickup: needsPickup(d.mode) ? !!d.pickup : false,
      };
    }
    if (anyComing && s.askStay && d.stayNeed !== undefined) base.stay = { need: d.stayNeed, rooms: d.stayNeed ? d.rooms : 0, nights: d.stayNeed ? d.nights : 0 };
    return mode === "open" ? { ...base, name: d.name.trim(), phone: cleanPhone(d.phone), people: d.people } : base;
  };

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSubmit(payload());
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Couldn't send your reply. Please try again.";
      setError(msg);
      toast(msg, "error");
      if (mode === "open" && /mobile|phone/i.test(msg)) {
        setFieldErr({ phone: msg });
        go("you");
      } else if (mode === "open" && /name/i.test(msg)) {
        setFieldErr({ name: msg });
        go("you");
      }
    } finally {
      setBusy(false);
    }
  };

  const titles: Record<StepKey, string> = {
    you: t.aboutYou,
    events: events.length === 1 ? t.pickOne : t.eventsQ,
    details: t.detailsTitle,
    blessing: t.blessingTitle(coupleLine(wedding, lang)),
    review: t.reviewTitle,
  };

  return (
    <div ref={top} className="scroll-mt-4">
      {/* progress */}
      <div className="mb-5">
        <p className="text-sm font-semibold text-(--c-ink-2)">{t.stepOf(idx + 1, steps.length)}</p>
        <ol className="mt-2 flex gap-1.5" aria-hidden>
          {steps.map((k, i) => (
            <li key={k} className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-(--c-accent)" : "bg-(--c-line)"}`} />
          ))}
        </ol>
      </div>

      <h3 ref={head} tabIndex={-1} className="font-display text-2xl leading-tight outline-none sm:text-[1.7rem]">
        {titles[step]}
      </h3>

      <div className="mt-5">
        {step === "you" && (
          <div className="space-y-5">
            <div>
              <label htmlFor="rsvp-name" className="mb-1.5 block font-semibold">
                {t.name}
              </label>
              <input id="rsvp-name" className="field" autoComplete="name" value={d.name} placeholder={t.namePh} maxLength={80} aria-invalid={!!fieldErr.name} aria-describedby={fieldErr.name ? "rsvp-name-e" : undefined} onChange={(e) => set({ name: e.target.value })} />
              {fieldErr.name && (
                <p id="rsvp-name-e" className="mt-1 text-sm font-medium text-no">
                  {fieldErr.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="rsvp-phone" className="mb-1.5 block font-semibold">
                {t.phone}
              </label>
              <div className="flex items-stretch">
                <span className="grid place-items-center rounded-l-md border border-r-0 border-line-strong bg-sunk px-3 text-ink-2">+91</span>
                <input
                  id="rsvp-phone"
                  className="field rounded-l-none"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={d.phone}
                  maxLength={14}
                  aria-invalid={!!fieldErr.phone}
                  aria-describedby="rsvp-phone-h"
                  onChange={(e) => set({ phone: e.target.value })}
                />
              </div>
              <p id="rsvp-phone-h" className={`mt-1 text-sm ${fieldErr.phone ? "font-medium text-no" : "text-(--c-ink-2)"}`}>
                {fieldErr.phone ?? t.phoneHint}
              </p>
            </div>
            <Stepper
              id="rsvp-people"
              label={t.howMany}
              value={d.people}
              max={20}
              t={t}
              onChange={(n) => setD((x) => ({ ...x, people: n, events: Object.fromEntries(Object.entries(x.events).map(([k, v]) => [k, { ...v, count: v.count > n || v.count === x.people ? n : v.count }])) }))}
            />
          </div>
        )}

        {step === "events" && (
          <div>
            {events.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setD((x) => ({ ...x, events: Object.fromEntries(Object.entries(x.events).map(([k, v]) => [k, { ...v, status: "yes" as const }])) }));
                  setError(null);
                }}
                className="mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-yes/60 bg-yes-soft font-semibold text-yes"
              >
                <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 8.5 3.2 3L13 4.5" />
                </svg>
                {t.comingAll}
              </button>
            )}
            <ul className="space-y-3">
              {events.map((e) => {
                const x = d.events[e.key];
                const missing = tried && !x?.status;
                return (
                  <li key={e.key} className={`rounded-xl border p-3.5 sm:p-4 ${missing ? "border-no/60 bg-no-soft/40" : "border-(--c-line) bg-white/60"}`}>
                    <p className="font-display text-xl leading-tight">{eventTitle(e, lang)}</p>
                    <p className="mb-3 text-sm text-(--c-ink-2)">
                      {dateShort(e.startsAt, lang)} · {time(e.startsAt, lang)}
                      {e.venue ? ` · ${e.venue}` : ""}
                    </p>
                    <StatusPicker value={x?.status} onChange={(st) => setEvent(e.key, { status: st })} t={t} label={eventTitle(e, lang)} invalid={missing} />
                    {missing && <p className="mt-2 text-sm font-medium text-no">{t.pickOne}</p>}
                    {x?.status && x.status !== "no" && max > 1 && (
                      <div className="mt-3 border-t border-(--c-line) pt-3">
                        <Stepper id={`ppl-${e.key}`} label={t.people} hint={t.upTo(max)} value={Math.min(x.count, max)} max={max} t={t} onChange={(n) => setEvent(e.key, { count: n })} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-6">
            {s.askDiet && (
              <Q title={t.food}>
                <Choices label={t.food} value={d.diet} onChange={(v) => set({ diet: v })} options={(["veg", "jain", "nonveg", "vegan", "none"] as const).map((v) => ({ value: v, label: t.diets[v] }))} />
              </Q>
            )}
            {s.askArrival && (
              <Q title={t.travel(city)}>
                <Choices label={t.travel(city)} value={d.mode} onChange={(v) => set({ mode: v })} options={(["train", "car", "flight", "bus", "local"] as const).map((v) => ({ value: v, label: t.modes[v] }))} />
                {d.mode && d.mode !== "local" && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="rsvp-at" className="mb-1.5 block font-semibold">
                        {t.arriveAt}
                      </label>
                      <input id="rsvp-at" type="datetime-local" className="field" value={d.at} onChange={(e) => set({ at: e.target.value })} aria-describedby="rsvp-at-h" />
                      <p id="rsvp-at-h" className="mt-1 text-sm text-(--c-ink-2)">
                        {t.arriveHint}
                      </p>
                    </div>
                    <div>
                      <label htmlFor="rsvp-from" className="mb-1.5 block font-semibold">
                        {t.fromCity}
                      </label>
                      <input id="rsvp-from" className="field" value={d.from} maxLength={60} placeholder={t.fromPh} autoComplete="address-level2" onChange={(e) => set({ from: e.target.value })} />
                    </div>
                    {(d.mode === "train" || d.mode === "flight") && (
                      <div className="sm:col-span-2">
                        <label htmlFor="rsvp-detail" className="mb-1.5 block font-semibold">
                          {d.mode === "train" ? t.trainNo : t.flightNo}
                        </label>
                        <input id="rsvp-detail" className="field" value={d.detail} maxLength={80} placeholder={d.mode === "train" ? t.trainPh : t.flightPh} onChange={(e) => set({ detail: e.target.value })} />
                      </div>
                    )}
                    {needsPickup(d.mode) && (
                      <div className="sm:col-span-2">
                        <p className="mb-2 font-semibold">{t.pickup(d.mode)}</p>
                        <Choices
                          label={t.pickup(d.mode)}
                          value={d.pickup === undefined ? undefined : d.pickup ? "y" : "n"}
                          onChange={(v) => set({ pickup: v === "y" })}
                          options={[
                            { value: "y", label: t.pickupYes },
                            { value: "n", label: t.pickupNo },
                          ]}
                        />
                      </div>
                    )}
                  </div>
                )}
              </Q>
            )}
            {s.askStay && (
              <Q title={t.stay}>
                <Choices
                  label={t.stay}
                  value={d.stayNeed === undefined ? undefined : d.stayNeed ? "y" : "n"}
                  onChange={(v) => set({ stayNeed: v === "y" })}
                  options={[
                    { value: "y", label: t.stayYes },
                    { value: "n", label: t.stayNo },
                  ]}
                />
                {d.stayNeed && (
                  <div className="mt-5 space-y-4">
                    <Stepper id="rsvp-rooms" label={t.rooms} value={d.rooms} max={10} t={t} onChange={(n) => set({ rooms: n })} />
                    <Stepper id="rsvp-nights" label={t.nights} value={d.nights} max={10} t={t} onChange={(n) => set({ nights: n })} />
                  </div>
                )}
              </Q>
            )}
          </div>
        )}

        {step === "blessing" && (
          <div>
            <label htmlFor="rsvp-msg" className="sr-only">
              {t.message}
            </label>
            <textarea
              id="rsvp-msg"
              rows={5}
              maxLength={400}
              value={d.message}
              placeholder={t.blessingPh}
              onChange={(e) => set({ message: e.target.value })}
              className="field min-h-36 resize-y font-serif text-lg leading-relaxed"
            />
            <p className="mt-1 flex justify-between text-sm text-(--c-ink-2)">
              <span>{t.optional}</span>
              <span className="num">{d.message.length}/400</span>
            </p>
          </div>
        )}

        {step === "review" && <Review d={d} events={events} t={t} lang={lang} mode={mode} max={max} anyComing={anyComing} settings={s} onEdit={go} />}
      </div>

      <div aria-live="polite" className="mt-4 min-h-0">
        {error && (
          <p role="alert" className="rounded-lg bg-no-soft px-3 py-2.5 text-[0.95rem] font-medium text-no">
            {error}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        {idx > 0 ? (
          <button type="button" onClick={() => go(steps[idx - 1])} className="min-h-12 rounded-full border-2 border-(--c-line) bg-white px-5 font-semibold text-(--c-ink)">
            {t.back}
          </button>
        ) : (
          onCancel && (
            <button type="button" onClick={onCancel} className="min-h-12 rounded-full border-2 border-(--c-line) bg-white px-5 font-semibold text-(--c-ink)">
              {t.back}
            </button>
          )
        )}
        {step === "review" ? (
          <button type="button" onClick={send} disabled={busy} className="min-h-13 flex-1 rounded-full bg-(--c-accent) px-6 text-[1.05rem] font-semibold text-(--c-on-accent) shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] disabled:opacity-60">
            {busy ? t.sending : t.send}
          </button>
        ) : (
          <button type="button" onClick={next} className="min-h-13 flex-1 rounded-full bg-(--c-accent) px-6 text-[1.05rem] font-semibold text-(--c-on-accent) shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)]">
            {t.next}
          </button>
        )}
      </div>
    </div>
  );
}

function Review({
  d,
  events,
  t,
  lang,
  mode,
  max,
  anyComing,
  settings,
  onEdit,
}: {
  d: Draft;
  events: WEvent[];
  t: Copy;
  lang: Lang;
  mode: "guest" | "open";
  max: number;
  anyComing: boolean;
  settings: PublicWedding["settings"];
  onEdit: (k: StepKey) => void;
}) {
  return (
    <div>
      {mode === "open" && (
        <Row t={t} onEdit={onEdit} label={t.name} k="you">
          <p className="font-semibold">{d.name}</p>
          <p className="num text-sm text-(--c-ink-2)">
            +91 {cleanPhone(d.phone)} · {t.peopleCount(d.people)}
          </p>
        </Row>
      )}
      <Row t={t} onEdit={onEdit} label={t.functions} k="events">
        <ul className="space-y-1.5">
          {events.map((e) => {
            const x = d.events[e.key];
            return (
              <li key={e.key} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold">{eventTitle(e, lang)}</span>
                {x?.status && <StatusBadge status={x.status} count={Math.min(x.count, max)} t={t} />}
              </li>
            );
          })}
        </ul>
      </Row>
      {anyComing && settings.askDiet && (
        <Row t={t} onEdit={onEdit} label={t.food} k="details">
          <p>{d.diet ? t.diets[d.diet] : t.notSaid}</p>
        </Row>
      )}
      {anyComing && settings.askArrival && (
        <Row t={t} onEdit={onEdit} label={t.arrival} k="details">
          <p>
            {d.mode
              ? [t.modes[d.mode], d.mode !== "local" && d.from, d.mode !== "local" && d.at && when(fromLocalInput(d.at), lang), (d.mode === "train" || d.mode === "flight") && d.detail, needsPickup(d.mode) && d.pickup && t.withPickup]
                  .filter(Boolean)
                  .join(" · ")
              : t.notSaid}
          </p>
        </Row>
      )}
      {anyComing && settings.askStay && (
        <Row t={t} onEdit={onEdit} label={t.room} k="details">
          <p>{d.stayNeed === undefined ? t.notSaid : d.stayNeed ? t.roomsNights(d.rooms, d.nights) : t.noRoom}</p>
        </Row>
      )}
      <Row t={t} onEdit={onEdit} label={t.message} k="blessing">
        <p className={d.message.trim() ? "font-serif text-[1.05rem] italic" : "text-(--c-ink-2)"}>{d.message.trim() ? `“${d.message.trim()}”` : t.notSaid}</p>
      </Row>
    </div>
  );
}

function Row({ label, k, children, t, onEdit }: { label: string; k: StepKey; children: ReactNode; t: Copy; onEdit: (k: StepKey) => void }) {
  return (
    <div className="flex items-start justify-between gap-3 border-t border-(--c-line) py-3 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-(--c-ink-2)">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
      <button type="button" onClick={() => onEdit(k)} className="min-h-10 shrink-0 rounded-full px-3 text-sm font-semibold text-(--c-accent) underline underline-offset-4">
        {t.edit}
      </button>
    </div>
  );
}
