"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { api, ApiError, type Guest } from "@/lib/api";
import { dateShort, plural, whatsapp } from "@/lib/format";
import { inviteUrl } from "@/lib/site";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { EventChips, MarigoldTrio, StatusCell } from "./bits";
import { GeneralLinkCard } from "./GeneralLinkCard";
import { copyText, fill, prettyPhone, readStore, writeStore } from "./lib";
import { preset, type Lang, type Mode } from "./templates";
import { useGuests } from "./useGuests";

type Saved = Record<Mode, { lang: Lang; text: string }>;
type Target = "opened" | "unopened" | "all";

export function SendScreen() {
  const { wedding } = useWedding();
  const toast = useToast();
  const { guests, setGuests, error, reload } = useGuests(wedding._id);
  const msgKey = `shagun.message.${wedding._id}`;
  const remKey = `shagun.reminded.${wedding._id}`;
  const [mode, setMode] = useState<Mode>("invite");
  const [target, setTarget] = useState<Target>("all");
  const [tpl, setTpl] = useState<Saved>(() => {
    const lang: Lang = wedding.language === "hi" ? "hi" : "en";
    const base: Saved = { invite: { lang, text: preset(wedding, "invite", lang) }, remind: { lang, text: preset(wedding, "remind", lang) } };
    const s = readStore<Partial<Saved>>(msgKey, {});
    return { invite: s.invite?.text ? s.invite : base.invite, remind: s.remind?.text ? s.remind : base.remind };
  });
  const [reminded, setReminded] = useState<Record<string, string>>(() => readStore(remKey, {}));
  const [skipped, setSkipped] = useState<string[]>([]);

  const all = useMemo(() => guests ?? [], [guests]);
  const notSent = all.filter((g) => !g.sentAt);
  const sent = all.filter((g) => g.sentAt);
  const waiting = sent.filter((g) => !g.rsvp?.at);
  const pool = waiting.filter((g) => (target === "opened" ? !!g.openedAt : target === "unopened" ? !g.openedAt : true));
  const todo = mode === "invite" ? notSent : pool.filter((g) => !reminded[g._id]);
  const done = mode === "invite" ? sent : pool.filter((g) => reminded[g._id]);
  const next = todo.find((g) => !skipped.includes(g._id)) ?? todo[0] ?? null;

  const saveTpl = (t: Saved) => {
    setTpl(t);
    writeStore(msgKey, t);
  };
  const messageFor = (g: Guest) => fill(tpl[mode].text, g.name, inviteUrl(wedding.slug, g.token));

  async function markSent(g: Guest, on = true) {
    const before = g.sentAt;
    setGuests((xs) => (xs ?? []).map((x) => (x._id === g._id ? { ...x, sentAt: on ? new Date().toISOString() : undefined } : x)));
    setSkipped((s) => s.filter((id) => id !== g._id));
    try {
      await api(`/api/weddings/${wedding._id}/guests/${g._id}`, { method: "PATCH", body: { sent: on } });
    } catch (e) {
      setGuests((xs) => (xs ?? []).map((x) => (x._id === g._id ? { ...x, sentAt: before } : x)));
      toast(`Couldn't mark ${g.name} as ${on ? "sent" : "not sent"}. ${(e as ApiError).message}`, "error");
    }
  }
  function markReminded(g: Guest) {
    const r = { ...reminded, [g._id]: new Date().toISOString() };
    setReminded(r);
    writeStore(remKey, r);
    setSkipped((s) => s.filter((id) => id !== g._id));
  }
  const onSend = (g: Guest) => (mode === "invite" ? (g.sentAt ? undefined : markSent(g)) : markReminded(g));
  async function copyLink(g: Guest) {
    if (await copyText(inviteUrl(wedding.slug, g.token))) toast(`Copied ${g.name}'s link`);
    else toast("Couldn't copy. Open their details on the Guests tab to see the link.", "error");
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
      <div aria-busy="true" aria-label="Loading" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-4">
          <div className="skeleton h-28" />
          <div className="skeleton h-44" />
          <div className="skeleton h-64" />
        </div>
        <div className="skeleton h-72" />
      </div>
    );

  const total = all.length;
  const pct = mode === "invite" ? (total ? (sent.length / total) * 100 : 0) : pool.length ? (done.length / pool.length) * 100 : 0;
  const sample = next ?? all[0];
  const nextName = sample?.name ?? "Sharma ji";
  const nextLink = sample ? inviteUrl(wedding.slug, sample.token) : inviteUrl(wedding.slug);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
      <div className="space-y-5">
        {/* progress + mode */}
        <section className="panel p-4 sm:p-5" aria-labelledby="send-progress">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="segmented" role="tablist" aria-label="What to send">
              <button type="button" role="tab" className="seg" aria-selected={mode === "invite"} onClick={() => (setMode("invite"), setSkipped([]))}>
                Invitations
              </button>
              <button type="button" role="tab" className="seg" aria-selected={mode === "remind"} onClick={() => (setMode("remind"), setSkipped([]))}>
                Reminders{waiting.length ? ` (${waiting.length})` : ""}
              </button>
            </div>
            <p className="num text-sm text-ink-3">
              {all.filter((g) => g.openedAt).length} opened · {all.filter((g) => g.rsvp?.at).length} replied
            </p>
          </div>
          <h2 id="send-progress" className="num mt-4 text-2xl font-semibold tracking-tight">
            {mode === "invite" ? (
              <>
                {sent.length} <span className="text-base font-normal text-ink-2">of {plural(total, "invitation")} sent</span>
              </>
            ) : (
              <>
                {done.length} <span className="text-base font-normal text-ink-2">of {pool.length} reminded</span>
              </>
            )}
          </h2>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sunk" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Progress">
            <div className="grow-x h-full rounded-full bg-kumkum transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          {mode === "remind" && (
            <div className="mt-4">
              <p className="text-sm text-ink-2">Remind families who got the invitation but haven&apos;t replied.</p>
              <div className="segmented mt-2" role="group" aria-label="Who to remind">
                {(
                  [
                    ["all", `Everyone waiting (${waiting.length})`],
                    ["opened", `Opened, no reply (${waiting.filter((g) => g.openedAt).length})`],
                    ["unopened", `Not opened (${waiting.filter((g) => !g.openedAt).length})`],
                  ] as const
                ).map(([k, label]) => (
                  <button key={k} type="button" className="seg" aria-pressed={target === k} onClick={() => (setTarget(k), setSkipped([]))}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {total === 0 ? (
          <section className="panel p-8 text-center">
            <MarigoldTrio className="mx-auto h-10 w-24" />
            <h2 className="section-title mt-3">Add your guests first</h2>
            <p className="mt-1 text-sm text-ink-2">Paste your list on the Guests tab. Each family gets their own link to send here.</p>
            <Link href={`/app/w/${wedding._id}/guests`} className="btn-kumkum mt-4">
              Go to the guest list
            </Link>
          </section>
        ) : next ? (
          <NextCard
            key={next._id}
            guest={next}
            mode={mode}
            left={todo.length}
            message={messageFor(next)}
            events={wedding.events}
            onSend={() => onSend(next)}
            onCopy={() => copyLink(next)}
            onMarkSent={() => (mode === "invite" ? markSent(next) : markReminded(next))}
            onSkip={todo.length > 1 ? () => setSkipped((s) => [...s.filter((id) => id !== next._id), next._id]) : undefined}
          />
        ) : (
          <section className="panel p-6 text-center sm:p-8" aria-live="polite">
            <MarigoldTrio className="mx-auto h-10 w-24" />
            {mode === "invite" ? (
              <>
                <h2 className="section-title mt-3">Every invitation is sent</h2>
                <p className="mt-1 text-sm text-ink-2">
                  {waiting.length ? `${plural(waiting.length, "family", "families")} haven't replied yet. A gentle reminder usually does it.` : "And everyone has replied. Time to relax."}
                </p>
                {waiting.length > 0 && (
                  <button type="button" className="btn-kumkum mt-4" onClick={() => setMode("remind")}>
                    Send reminders
                  </button>
                )}
              </>
            ) : (
              <>
                <h2 className="section-title mt-3">{pool.length ? "Everyone here has been reminded" : "No one to remind"}</h2>
                <p className="mt-1 text-sm text-ink-2">{pool.length ? "Give them a day or two. Replies show up on the Headcount tab." : "Everyone who got the invitation has replied, or nothing is sent yet."}</p>
              </>
            )}
          </section>
        )}

        <TemplateEditor
          mode={mode}
          value={tpl[mode]}
          onChange={(v) => saveTpl({ ...tpl, [mode]: v })}
          onPreset={(lang) => saveTpl({ ...tpl, [mode]: { lang, text: preset(wedding, mode, lang) } })}
          previewName={nextName}
          previewLink={nextLink}
        />

        {total > 0 && (
          <section aria-label={mode === "invite" ? "Invitations to send" : "Reminders to send"}>
            {todo.length > 0 && (
              <h2 id="queue-todo" className="section-title">
                {mode === "invite" ? "Not sent yet" : "Not reminded yet"} <span className="num text-ink-3">({todo.length})</span>
              </h2>
            )}
            {todo.length === 0 ? null : (
              <ul className="panel mt-2 divide-y divide-line">
                {todo.map((g) => (
                  <QueueRow key={g._id} guest={g} highlight={g._id === next?._id}>
                    {g.phone ? (
                      <a href={whatsapp(messageFor(g), g.phone)} target="_blank" rel="noreferrer" className="btn-whatsapp min-h-10 px-3" onClick={() => onSend(g)} aria-label={`${mode === "invite" ? "Send" : "Remind"} ${g.name} on WhatsApp`}>
                        <WaIcon /> {mode === "invite" ? "Send" : "Remind"}
                      </a>
                    ) : (
                      <>
                        <button type="button" className="btn-ghost min-h-10 px-3" onClick={() => copyLink(g)}>
                          Copy link
                        </button>
                        <button type="button" className="btn-quiet min-h-10 px-2" onClick={() => (mode === "invite" ? markSent(g) : markReminded(g))}>
                          {mode === "invite" ? "Mark sent" : "Done"}
                        </button>
                      </>
                    )}
                  </QueueRow>
                ))}
              </ul>
            )}

            {done.length > 0 && (
              <details className="group mt-5" open={todo.length === 0}>
                <summary className="flex min-h-11 items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                  <svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-90" aria-hidden>
                    <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  {mode === "invite" ? "Sent" : "Reminded"} <span className="num font-normal text-ink-3">({done.length})</span>
                </summary>
                <ul className="panel mt-2 divide-y divide-line">
                  {done.map((g) => (
                    <QueueRow key={g._id} guest={g} status={mode === "invite" ? <StatusCell guest={g} compact /> : <span className="badge">Reminded {dateShort(reminded[g._id])}</span>}>
                      {g.phone ? (
                        <a href={whatsapp(messageFor(g), g.phone)} target="_blank" rel="noreferrer" className="btn-quiet min-h-10 px-2" aria-label={`Send ${g.name} the message again on WhatsApp`}>
                          Send again
                        </a>
                      ) : (
                        <button type="button" className="btn-quiet min-h-10 px-2" onClick={() => copyLink(g)}>
                          Copy link
                        </button>
                      )}
                      {mode === "invite" && !g.openedAt && (
                        <button type="button" className="btn-quiet min-h-10 px-2 text-ink-3" onClick={() => markSent(g, false)}>
                          Mark not sent
                        </button>
                      )}
                    </QueueRow>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}
      </div>

      <aside className="space-y-5 lg:sticky lg:top-4">
        <GeneralLinkCard wedding={wedding} />
        <p className="px-1 text-xs leading-relaxed text-ink-3">
          Shagun doesn&apos;t send messages itself. Each button opens WhatsApp with the message ready, from your own number, so it reaches them like any message from family.
        </p>
      </aside>
    </div>
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.7.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"
      />
    </svg>
  );
}

function QueueRow({ guest, highlight, status, children }: { guest: Guest; highlight?: boolean; status?: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:flex-nowrap sm:px-4 ${highlight ? "bg-kumkum-soft/40" : ""}`}>
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold leading-snug">{guest.name}</p>
        <p className="truncate text-sm text-ink-3">
          {[guest.group, guest.phone ? prettyPhone(guest.phone) : "No number", plural(guest.maxPeople, "person", "people")].filter(Boolean).join(" · ")}
        </p>
        {status && <div className="mt-1">{status}</div>}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1">{children}</div>
    </li>
  );
}

/** The "go down the list" card: one family at a time, big WhatsApp button, then the next one. */
function NextCard({
  guest,
  mode,
  left,
  message,
  events,
  onSend,
  onCopy,
  onMarkSent,
  onSkip,
}: {
  guest: Guest;
  mode: Mode;
  left: number;
  message: string;
  events: Parameters<typeof EventChips>[0]["events"];
  onSend: () => void;
  onCopy: () => void;
  onMarkSent: () => void;
  onSkip?: () => void;
}) {
  return (
    <section className="rise panel border-line-strong p-4 shadow-pop sm:p-6" aria-labelledby="next-guest" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">{mode === "invite" ? "Next guest" : "Next reminder"}</p>
        <p className="num text-sm text-ink-3">{left} left</p>
      </div>
      <h2 id="next-guest" className="mt-2 font-display text-[1.7rem] leading-tight">
        {guest.name}
      </h2>
      <p className="mt-1 text-sm text-ink-2">
        {[guest.group, guest.phone ? prettyPhone(guest.phone) : "No WhatsApp number saved", `up to ${plural(guest.maxPeople, "person", "people")}`].filter(Boolean).join(" · ")}
      </p>
      <div className="mt-2">
        <EventChips guest={guest} events={events} />
      </div>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        {guest.phone ? (
          <a href={whatsapp(message, guest.phone)} target="_blank" rel="noreferrer" className="btn-whatsapp min-h-12 flex-1 text-base sm:flex-none sm:px-6" onClick={onSend}>
            <WaIcon /> {mode === "invite" ? "Send on WhatsApp" : "Remind on WhatsApp"}
          </a>
        ) : (
          <>
            <button type="button" className="btn-primary min-h-12 flex-1 text-base sm:flex-none sm:px-6" onClick={onCopy}>
              Copy link
            </button>
            <button type="button" className="btn-ghost min-h-12" onClick={onMarkSent}>
              {mode === "invite" ? "I've sent it" : "Done"}
            </button>
          </>
        )}
        {onSkip && (
          <button type="button" className="btn-quiet min-h-12 text-ink-2" onClick={onSkip}>
            Skip for now
          </button>
        )}
      </div>
      <p className="hint mt-3">
        {guest.phone
          ? `WhatsApp opens with the message ready. Tap send there, then come back here for the next ${mode === "invite" ? "guest" : "one"}.`
          : "Copy their link and send it however you reach them, then mark it sent."}
      </p>
    </section>
  );
}

function TemplateEditor({
  mode,
  value,
  onChange,
  onPreset,
  previewName,
  previewLink,
}: {
  mode: Mode;
  value: { lang: Lang; text: string };
  onChange: (v: { lang: Lang; text: string }) => void;
  onPreset: (lang: Lang) => void;
  previewName: string;
  previewLink: string;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const missingLink = !value.text.includes("{link}");
  const insert = (token: string) => {
    const t = ref.current;
    const at = t ? t.selectionStart : value.text.length;
    const end = t ? t.selectionEnd : at;
    onChange({ ...value, text: value.text.slice(0, at) + token + value.text.slice(end) });
    requestAnimationFrame(() => {
      t?.focus();
      t?.setSelectionRange(at + token.length, at + token.length);
    });
  };
  const preview = fill(value.text, previewName, previewLink);
  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="msg-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="msg-title" className="section-title">
          {mode === "invite" ? "Your message" : "Reminder message"}
        </h2>
        <div className="flex items-center gap-2">
          <div className="segmented" role="group" aria-label="Language">
            <button type="button" className="seg" aria-pressed={value.lang === "en"} onClick={() => onPreset("en")}>
              English
            </button>
            <button type="button" className="seg" aria-pressed={value.lang === "hi"} onClick={() => onPreset("hi")} lang="hi">
              हिंदी
            </button>
          </div>
          <button type="button" className="btn-ghost min-h-9 px-3" onClick={() => setEditing((e) => !e)} aria-expanded={editing}>
            {editing ? "Done" : "Edit"}
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-4">
          <label htmlFor="msg-text" className="label">
            Message
          </label>
          <textarea id="msg-text" ref={ref} className="field min-h-56 leading-relaxed" value={value.text} onChange={(e) => onChange({ ...value, text: e.target.value })} lang={value.lang} maxLength={1500} />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-3">Insert:</span>
            <button type="button" className="badge min-h-8 px-2.5 text-sm hover:bg-line" onClick={() => insert("{name}")}>
              {"{name}"}
            </button>
            <button type="button" className="badge min-h-8 px-2.5 text-sm hover:bg-line" onClick={() => insert("{link}")}>
              {"{link}"}
            </button>
            <button type="button" className="ml-auto text-sm font-semibold text-kumkum hover:underline" onClick={() => onPreset(value.lang)}>
              Reset to the ready-made one
            </button>
          </div>
          <p className="hint">{"{name}"} becomes the name on their invitation, {"{link}"} their personal link. Saved on this phone.</p>
          {missingLink && (
            <p role="alert" className="mt-2 rounded-md bg-maybe-soft px-3 py-2 text-sm font-medium text-maybe">
              Add {"{link}"} so each family gets their own invitation.
            </p>
          )}
        </div>
      )}

      <div className="mt-4 rounded-lg bg-[#efeae2] p-3 sm:p-4">
        <p className="mb-2 text-xs font-medium text-ink-2">Preview for {previewName}</p>
        <div lang={value.lang} className="ml-auto max-w-[34rem] whitespace-pre-wrap break-words rounded-lg rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[0.9375rem] leading-relaxed text-ink shadow-[0_1px_0.5px_rgb(0_0_0/0.13)]">
          {preview.split(previewLink).map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && <span className="text-info underline">{previewLink}</span>}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
