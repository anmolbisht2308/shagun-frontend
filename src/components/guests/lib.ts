import type { Guest, Side, WEvent } from "@/lib/api";

/** Where an invitation stands, furthest step first. */
export type Stage = "replied" | "opened" | "sent" | "notsent";
export const stageOf = (g: Guest): Stage => (g.rsvp?.at ? "replied" : g.openedAt ? "opened" : g.sentAt ? "sent" : "notsent");
export const STAGE_LABEL: Record<Stage, string> = { notsent: "Not sent", sent: "Sent", opened: "Opened", replied: "Replied" };

export const SIDE_LABEL: Record<Side, string> = { bride: "Bride's side", groom: "Groom's side", both: "Both sides" };
export const SIDE_SHORT: Record<Side, string> = { bride: "Bride", groom: "Groom", both: "Both" };

export const FREE_LIMIT = 100;

/** "Ganesh Puja" → "Gan" for phone-width chips; the full title goes in a tooltip and for screen readers. */
export const abbr = (title: string) => {
  const first = title.trim().split(/\s+/)[0] ?? title;
  return first.length <= 4 ? first : first.slice(0, 3);
};

/** 9811100001 → "98111 00001" */
export const prettyPhone = (p?: string) => (p && /^\d{10}$/.test(p) ? `${p.slice(0, 5)} ${p.slice(5)}` : (p ?? ""));

/** Totals of a guest's replies across their events. */
export function replyCounts(g: Guest) {
  const ev = g.rsvp?.events ?? [];
  return {
    yes: ev.filter((e) => e.status === "yes").length,
    maybe: ev.filter((e) => e.status === "maybe").length,
    no: ev.filter((e) => e.status === "no").length,
    people: Math.max(0, ...ev.filter((e) => e.status === "yes").map((e) => e.count ?? 1)),
  };
}

export const eventsOf = (g: Guest, events: WEvent[]) => events.filter((e) => g.events.includes(e.key));

export const groupsOf = (guests: Guest[]) => [...new Set(guests.map((g) => g.group?.trim()).filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));

/** Fill a message template: {name} and {link}. */
export const fill = (tpl: string, name: string, link: string) => tpl.replaceAll("{name}", name).replaceAll("{link}", link);

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const t = Object.assign(document.createElement("textarea"), { value: text });
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export const readStore = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
};
export const writeStore = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};
