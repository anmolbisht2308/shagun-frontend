import type { EventKind, Person, Settings, Theme, Wedding } from "@/lib/api";
import { fromLocalInput, toLocalInput } from "@/lib/format";
import { cleanPhone } from "./kinds";

/* Editable copies of a wedding for the invitation editor, and the payloads the API takes. */

export type EventDraft = { uid: string; key?: string; kind: EventKind; title: string; titleHi: string; local: string; venue: string; address: string; mapUrl: string; dress: string; note: string };
export type PersonDraft = Required<Person>;
export type DetailsDraft = {
  bride: PersonDraft;
  groom: PersonDraft;
  invocation: boolean;
  blessing: string;
  blessingHi: string;
  hosts: string;
  hostsHi: string;
  hashtag: string;
  contacts: { uid: string; name: string; phone: string }[];
  theme: Theme;
  language: "en" | "hi";
  settings: Settings;
};
export type Errors = Record<string, string>;

const person = (p?: Person): PersonDraft => ({ name: p?.name ?? "", nameHi: p?.nameHi ?? "", parents: p?.parents ?? "", parentsHi: p?.parentsHi ?? "" });

export const eventsFrom = (w: Wedding): EventDraft[] =>
  w.events.map((e) => ({
    uid: e.key,
    key: e.key,
    kind: e.kind,
    title: e.title ?? "",
    titleHi: e.titleHi ?? "",
    local: e.startsAt ? toLocalInput(e.startsAt) : "",
    venue: e.venue ?? "",
    address: e.address ?? "",
    mapUrl: e.mapUrl ?? "",
    dress: e.dress ?? "",
    note: e.note ?? "",
  }));

export const detailsFrom = (w: Wedding): DetailsDraft => ({
  bride: person(w.bride),
  groom: person(w.groom),
  invocation: !!w.invocation,
  blessing: w.blessing ?? "",
  blessingHi: w.blessingHi ?? "",
  hosts: w.hosts ?? "",
  hostsHi: w.hostsHi ?? "",
  hashtag: w.hashtag ?? "",
  contacts: (w.contacts ?? []).map((c, i) => ({ uid: `c${i}`, name: c.name ?? "", phone: c.phone ?? "" })),
  theme: w.theme,
  language: w.language,
  settings: { askArrival: !!w.settings?.askArrival, askStay: !!w.settings?.askStay, askDiet: !!w.settings?.askDiet, openRsvp: !!w.settings?.openRsvp, showGuestCount: !!w.settings?.showGuestCount },
});

const opt = (s: string) => (s.trim() ? s.trim() : undefined);

export const eventsPayload = (list: EventDraft[]) =>
  list.map((e) => ({
    key: e.key,
    kind: e.kind,
    title: e.title.trim(),
    titleHi: opt(e.titleHi),
    startsAt: e.local ? fromLocalInput(e.local) : "",
    venue: opt(e.venue),
    address: opt(e.address),
    mapUrl: opt(e.mapUrl),
    dress: opt(e.dress),
    note: opt(e.note),
  }));

const trimPerson = (p: PersonDraft) => ({ name: p.name.trim(), nameHi: p.nameHi.trim(), parents: p.parents.trim(), parentsHi: p.parentsHi.trim() });

/** The three parts of the details draft, each as the PATCH body it becomes (also used to tell what changed). */
export const couplePayload = (d: DetailsDraft) => ({
  bride: trimPerson(d.bride),
  groom: trimPerson(d.groom),
  invocation: d.invocation,
  blessing: d.blessing.trim(),
  blessingHi: d.blessingHi.trim(),
  hosts: d.hosts.trim(),
  hostsHi: d.hostsHi.trim(),
  hashtag: d.hashtag.trim(),
  contacts: d.contacts.filter((c) => c.name.trim() || c.phone.trim()).map((c) => ({ name: c.name.trim(), phone: cleanPhone(c.phone) ?? c.phone.trim() })),
});
export const lookPayload = (d: DetailsDraft) => ({ theme: d.theme, language: d.language });
export const questionsPayload = (d: DetailsDraft) => ({ settings: d.settings });

const urlOk = (s: string) => {
  try {
    const u = new URL(s.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

export function checkEvents(list: EventDraft[]): Errors {
  const e: Errors = {};
  for (const ev of list) {
    if (!ev.title.trim()) e[`${ev.uid}.title`] = "Give this function a name";
    if (!ev.local) e[`${ev.uid}.local`] = "Pick the date and time";
    if (ev.mapUrl.trim() && !urlOk(ev.mapUrl)) e[`${ev.uid}.mapUrl`] = "Paste the full link, starting with https://";
  }
  return e;
}

export function checkDetails(d: DetailsDraft): Errors {
  const e: Errors = {};
  if (!d.bride.name.trim()) e["bride.name"] = "Enter the bride's name";
  if (!d.groom.name.trim()) e["groom.name"] = "Enter the groom's name";
  for (const c of d.contacts) {
    const has = c.name.trim() || c.phone.trim();
    if (!has) continue;
    if (!c.name.trim()) e[`${c.uid}.name`] = "Whose number is this?";
    if (!cleanPhone(c.phone)) e[`${c.uid}.phone`] = "Enter a 10-digit mobile number";
  }
  return e;
}

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
