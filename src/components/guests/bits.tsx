import type { Guest, WEvent } from "@/lib/api";
import { Marigold, OrnamentDefs } from "@/components/ui/Ornaments";
import { abbr, eventsOf, replyCounts, stageOf, STAGE_LABEL } from "./lib";

const STAGE_TONE = {
  notsent: "bg-sunk text-ink-2",
  sent: "bg-info-soft text-info",
  opened: "bg-gold-soft text-gold-ink",
  replied: "bg-yes-soft text-yes",
} as const;

/** Not sent / Sent / Opened / Replied, with the per-event yes · maybe · no summary once they reply. */
export function StatusCell({ guest, compact = false }: { guest: Guest; compact?: boolean }) {
  const s = stageOf(guest);
  const c = replyCounts(guest);
  return (
    <div className={compact ? "flex flex-wrap items-center gap-x-2 gap-y-1" : ""}>
      <span className={`badge ${STAGE_TONE[s]}`}>
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
        {STAGE_LABEL[s]}
      </span>
      {s === "replied" && (
        <p className={`num text-xs ${compact ? "" : "mt-1"}`}>
          {c.yes > 0 && <span className="font-semibold text-yes">{c.yes} yes</span>}
          {c.maybe > 0 && (
            <>
              {c.yes > 0 && <span className="text-ink-3"> · </span>}
              <span className="font-semibold text-maybe">{c.maybe} maybe</span>
            </>
          )}
          {c.no > 0 && (
            <>
              {c.yes + c.maybe > 0 && <span className="text-ink-3"> · </span>}
              <span className="font-semibold text-no">{c.no} no</span>
            </>
          )}
          {c.yes + c.maybe + c.no === 0 && <span className="text-ink-3">No functions picked</span>}
        </p>
      )}
    </div>
  );
}

/** The functions a guest is invited to, as small chips. Full titles from `lg`, short ones below. */
export function EventChips({ guest, events, full = false }: { guest: Guest; events: WEvent[]; full?: boolean }) {
  const mine = eventsOf(guest, events);
  if (mine.length === 0) return <span className="text-xs text-ink-3">None</span>;
  if (mine.length === events.length && events.length > 2)
    return (
      <span className="badge bg-kumkum-soft text-kumkum-deep" title={mine.map((e) => e.title).join(", ")}>
        All {events.length} functions
      </span>
    );
  return (
    <span className="flex flex-wrap gap-1">
      {mine.map((e) => (
        <span key={e.key} className="badge" title={e.title}>
          {full ? (
            e.title
          ) : (
            <>
              <span aria-hidden className="lg:hidden">
                {abbr(e.title)}
              </span>
              <span className="sr-only lg:not-sr-only">{e.title}</span>
            </>
          )}
        </span>
      ))}
    </span>
  );
}

/** Three small marigolds for empty states. */
export function MarigoldTrio({ className = "h-10 w-24" }: { className?: string }) {
  return (
    <>
      <OrnamentDefs />
      <svg viewBox="0 0 120 50" className={className} aria-hidden>
        <Marigold x={24} y={28} r={14} />
        <Marigold x={60} y={22} r={18} grad="mgY" />
        <Marigold x={96} y={28} r={14} />
      </svg>
    </>
  );
}
