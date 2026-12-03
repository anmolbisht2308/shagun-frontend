"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { OrnamentDefs } from "@/components/ui/Ornaments";
import { api, ApiError, type Wedding } from "@/lib/api";
import { inviteUrl } from "@/lib/site";
import { CoupleSection, LookSection, QuestionsSection } from "./DetailsSections";
import { checkDetails, checkEvents, couplePayload, detailsFrom, eventsFrom, eventsPayload, lookPayload, questionsPayload, same, type DetailsDraft, type Errors, type EventDraft } from "./draft";
import { EventsEditor } from "./EventsEditor";
import { CoHosts, DangerZone, useHosts } from "./People";

const SECTIONS = [
  ["functions", "Functions"],
  ["couple", "Couple & families"],
  ["look", "Look"],
  ["questions", "Questions for guests"],
  ["cohosts", "Co-hosts"],
  ["danger", "Delete wedding"],
] as const;
type SectionId = (typeof SECTIONS)[number][0];

function Section({ id, title, lead, dirty, children }: { id: SectionId; title: string; lead?: ReactNode; dirty?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 border-t border-line pt-7 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={`${id}-h`} className="font-display text-[1.45rem] leading-tight text-ink">
          {title}
        </h2>
        {dirty && <span className="badge bg-maybe-soft text-maybe">Not saved yet</span>}
      </div>
      {lead && <p className="mt-1 max-w-2xl text-sm text-ink-2">{lead}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function InviteEditor() {
  const { wedding, setWedding } = useWedding();
  const toast = useToast();
  const { hosts, setHosts, error: hostsError } = useHosts(wedding._id);

  const [events, setEvents] = useState<EventDraft[]>(() => eventsFrom(wedding));
  const [details, setDetails] = useState<DetailsDraft>(() => detailsFrom(wedding));
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverErr, setServerErr] = useState<{ events?: string; details?: string }>({});

  const base = useMemo(() => ({ events: eventsPayload(eventsFrom(wedding)), details: detailsFrom(wedding) }), [wedding]);
  const dirty = {
    functions: !same(eventsPayload(events), base.events),
    couple: !same(couplePayload(details), couplePayload(base.details)),
    look: !same(lookPayload(details), lookPayload(base.details)),
    questions: !same(questionsPayload(details), questionsPayload(base.details)),
  };
  const detailsDirty = dirty.couple || dirty.look || dirty.questions;
  const anyDirty = dirty.functions || detailsDirty;

  const errors: Errors = tried ? { ...(dirty.functions ? checkEvents(events) : {}), ...(detailsDirty ? checkDetails(details) : {}) } : {};

  // don't lose an afternoon's typing to a closed tab
  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  const discard = () => {
    setEvents(eventsFrom(wedding));
    setDetails(detailsFrom(wedding));
    setTried(false);
    setServerErr({});
  };

  const save = async () => {
    setTried(true);
    const problems = { ...(dirty.functions ? checkEvents(events) : {}), ...(detailsDirty ? checkDetails(details) : {}) };
    if (Object.keys(problems).length) {
      toast("Some fields need a fix before saving", "error");
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true'], .border-no")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setSaving(true);
    const errs: { events?: string; details?: string } = {};
    let latest: Wedding | null = null;
    if (dirty.functions) {
      try {
        const r = await api<{ wedding: Wedding }>(`/api/weddings/${wedding._id}/events`, { method: "PUT", body: { events: eventsPayload(events) } });
        latest = r.wedding;
        setEvents(eventsFrom(r.wedding));
      } catch (e) {
        errs.events = (e as ApiError).message;
      }
    }
    if (detailsDirty) {
      try {
        const body = { ...(dirty.couple ? couplePayload(details) : {}), ...(dirty.look ? lookPayload(details) : {}), ...(dirty.questions ? questionsPayload(details) : {}) };
        const r = await api<{ wedding: Wedding }>(`/api/weddings/${wedding._id}`, { method: "PATCH", body });
        latest = r.wedding;
        setDetails(detailsFrom(r.wedding));
      } catch (e) {
        errs.details = (e as ApiError).message;
      }
    }
    if (latest) {
      // a details save returns the events too; keep any event edits that failed to save
      setWedding(latest);
    }
    setServerErr(errs);
    setSaving(false);
    if (errs.events || errs.details) toast("Couldn't save everything. See the message in red.", "error");
    else {
      setTried(false);
      toast("Saved. Guests see the changes when they next open the card.");
    }
  };

  const changed = SECTIONS.filter(([id]) => dirty[id as keyof typeof dirty]).map(([, l]) => l);
  const preview = inviteUrl(wedding.slug);

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <OrnamentDefs />
      <aside className="hidden lg:block">
        <nav aria-label="Invitation sections" className="sticky top-20">
          <p className="eyebrow">Invitation</p>
          <ul className="mt-3 grid gap-0.5 text-sm">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="flex min-h-9 items-center justify-between gap-2 rounded-md px-2.5 font-medium text-ink-2 hover:bg-sunk hover:text-ink">
                  {label}
                  {dirty[id as keyof typeof dirty] && <span className="size-2 rounded-full bg-maybe" aria-label="not saved yet" />}
                </a>
              </li>
            ))}
          </ul>
          <a href={preview} target="_blank" rel="noreferrer" className="btn-ghost mt-5 w-full">
            Preview invitation ↗
          </a>
        </nav>
      </aside>

      <div className="min-w-0">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-sunk px-4 py-3 lg:hidden">
          <p className="text-sm text-ink-2">Edit what guests see on the card.</p>
          <a href={preview} target="_blank" rel="noreferrer" className="btn-ghost">
            Preview ↗
          </a>
        </div>

        <div className="grid gap-10">
          <Section id="functions" title="Functions" dirty={dirty.functions} lead="Each function guests are invited to, with its time and place. You choose who is invited to which when you add guests.">
            <EventsEditor events={events} onChange={setEvents} errors={errors} serverError={serverErr.events} />
          </Section>

          <Section id="couple" title="Couple & families" dirty={dirty.couple} lead="Names and lines as they appear on the card. Fill the Hindi lines too, and guests reading in Hindi see those.">
            {serverErr.details && (
              <p role="alert" className="mb-4 rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
                Couldn&apos;t save: {serverErr.details}
              </p>
            )}
            <CoupleSection d={details} set={(p) => setDetails((d) => ({ ...d, ...p }))} errors={errors} />
          </Section>

          <Section id="look" title="Look" dirty={dirty.look} lead="The colours of the card, and the language it opens in.">
            <LookSection d={details} set={(p) => setDetails((d) => ({ ...d, ...p }))} errors={errors} />
          </Section>

          <Section id="questions" title="Questions for guests" dirty={dirty.questions} lead="Besides yes or no for each function, what should the reply form ask?">
            <QuestionsSection d={details} set={(p) => setDetails((d) => ({ ...d, ...p }))} errors={errors} />
          </Section>

          <Section id="cohosts" title="Co-hosts" lead="Family members who help run the guest list from their own phones.">
            <CoHosts weddingId={wedding._id} hosts={hosts} setHosts={setHosts} loadError={hostsError} />
          </Section>

          <Section id="danger" title="Delete wedding">
            <DangerZone wedding={wedding} hosts={hosts} />
          </Section>
        </div>

        {/* appears from the bottom whenever something isn't saved (the layout leaves pb-24 for it) */}
        <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 shadow-[0_-8px_24px_-12px_rgb(31_26_23/0.25)] backdrop-blur-md transition-[transform,visibility] duration-200 motion-reduce:transition-none ${anyDirty ? "visible translate-y-0" : "invisible translate-y-full"}`} aria-hidden={!anyDirty} inert={!anyDirty}>
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
            <p className="min-w-0 flex-1 text-sm" aria-live="polite">
              <span className="block font-semibold text-ink">Unsaved changes</span>
              <span className="block truncate text-ink-2">{changed.join(", ")}</span>
            </p>
            <button type="button" onClick={discard} disabled={saving} className="btn-quiet">
              Discard
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-kumkum min-h-11 px-5">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
