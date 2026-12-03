/* A calendar file for the functions a guest said yes to, made on the phone (no server round trip). */
import type { WEvent } from "@/lib/api";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
/** RFC 5545 lines are folded at 75 octets; keep it simple by folding at 70 characters. */
const fold = (line: string) => line.match(/.{1,70}/gu)?.join("\r\n ") ?? line;

export function buildIcs(opts: { couple: string; slug: string; events: WEvent[]; url: string }) {
  const now = stamp(new Date());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shagun//Invitation//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const e of opts.events) {
    const start = new Date(e.startsAt);
    const end = new Date(start.getTime() + 3 * 60 * 60_000);
    const where = [e.venue, e.address].filter(Boolean).join(", ");
    const desc = [`${opts.couple}: ${e.title}`, e.dress ? `Dress: ${e.dress}` : "", e.note ?? "", e.mapUrl ? `Map: ${e.mapUrl}` : "", `Invitation: ${opts.url}`].filter(Boolean).join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${opts.slug}-${e.key}@shagun`,
      `DTSTAMP:${now}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      fold(`SUMMARY:${esc(`${e.title} · ${opts.couple}`)}`),
      ...(where ? [fold(`LOCATION:${esc(where)}`)] : []),
      fold(`DESCRIPTION:${esc(desc)}`),
      "BEGIN:VALARM",
      "TRIGGER:-PT3H",
      "ACTION:DISPLAY",
      fold(`DESCRIPTION:${esc(e.title)}`),
      "END:VALARM",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcs(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
