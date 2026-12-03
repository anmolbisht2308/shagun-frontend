import { EventMark } from "@/components/ui/Ornaments";
import { SectionHead } from "./Section";

/* Sample numbers for a 112-family wedding, a week before. Kept consistent: veg + jain + non-veg = coming. */
const HEADCOUNT = [
  { kind: "ganesh", title: "Ganesh Puja", when: "Fri 12 Feb, 9:00 am", coming: 42, of: 48, veg: 42, jain: 0, nonveg: 0 },
  { kind: "mehendi", title: "Mehendi", when: "Fri 12 Feb, 4:00 pm", coming: 96, of: 118, veg: 81, jain: 6, nonveg: 9 },
  { kind: "sangeet", title: "Sangeet", when: "Sat 13 Feb, 7:00 pm", coming: 214, of: 262, veg: 168, jain: 11, nonveg: 35 },
  { kind: "wedding", title: "Wedding", when: "Sun 14 Feb, 8:00 pm", coming: 386, of: 431, veg: 302, jain: 18, nonveg: 66 },
  { kind: "reception", title: "Reception", when: "Tue 16 Feb, 7:30 pm", coming: 342, of: 404, veg: 259, jain: 14, nonveg: 69 },
];

const ARRIVALS = [
  { time: "06:40", who: "Sharma family", n: 5, how: "Train from Lucknow", where: "Bareilly Jn, coach S4", pickup: "needed" },
  { time: "09:15", who: "Mama ji", n: 3, how: "Own car from Delhi", where: "Straight to home", pickup: "none" },
  { time: "13:10", who: "Priya & Karan", n: 2, how: "Flight from Mumbai", where: "Bareilly airport", pickup: "Varun" },
  { time: "17:50", who: "Tiwari family", n: 4, how: "Train from Delhi", where: "Bareilly Jn, coach B2", pickup: "needed" },
];

export function FamilySide() {
  return (
    <section aria-labelledby="family-title" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead id="family-title" eyebrow="Your side" hindi="घरवालों के लिए" title="One page of numbers you can read out to the caterer.">
            <p>Headcounts per function with veg and Jain counted separately, who arrives when and from where, and which rooms are filled. It updates as each family replies.</p>
          </SectionHead>
          <p className="badge border border-dashed border-line-strong bg-paper px-2.5 py-1">Preview · sample numbers</p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          {/* Headcount */}
          <div className="panel overflow-hidden" aria-label="Sample headcount by function">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-3 sm:px-5">
              <h3 className="section-title">Headcount</h3>
              <p className="text-sm text-ink-3">
                <span className="num font-semibold text-ink">87</span> of 112 families replied
              </p>
            </div>
            <ul className="divide-y divide-line">
              {HEADCOUNT.map((e, i) => (
                <li key={e.title} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
                  <EventMark kind={e.kind} size={36} />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-ink">{e.title}</p>
                    <p className="text-xs text-ink-3">{e.when}</p>
                  </div>
                  <p className="text-right leading-tight">
                    <span className="num block font-display text-[1.6rem] text-ink">{e.coming}</span>
                    <span className="text-[11px] text-ink-3">coming</span>
                  </p>
                  <div className="col-span-3 sm:col-span-2 sm:col-start-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-sunk" aria-hidden>
                      <div className="grow-x h-full rounded-full bg-kumkum" style={{ width: `${(e.coming / e.of) * 100}%`, ["--d" as string]: `${i * 90}ms` }} />
                    </div>
                    <p className="num mt-1.5 flex flex-wrap gap-x-3 text-xs text-ink-2">
                      <span>Veg {e.veg}</span>
                      {e.jain > 0 && <span>Jain {e.jain}</span>}
                      {e.nonveg > 0 && <span>Non-veg {e.nonveg}</span>}
                      <span className="text-ink-3">of {e.of} invited</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-5">
            {/* Arrivals board */}
            <div className="panel overflow-hidden" aria-label="Sample arrivals board">
              <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                <h3 className="section-title">Arrivals · Fri 12 Feb</h3>
                <p className="text-sm text-ink-3">
                  <span className="num font-semibold text-ink">2</span> pickups open
                </p>
              </div>
              <ul className="divide-y divide-line">
                {ARRIVALS.map((a) => (
                  <li key={a.who} className="flex gap-3 px-4 py-3 sm:px-5">
                    <span className="num w-12 shrink-0 pt-0.5 font-semibold text-ink">{a.time}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight text-ink">
                        {a.who} <span className="num font-normal text-ink-3">· {a.n}</span>
                      </p>
                      <p className="text-xs leading-snug text-ink-2">
                        {a.how}, {a.where}
                      </p>
                    </div>
                    <span className="shrink-0 self-start">
                      {a.pickup === "needed" ? (
                        <span className="badge bg-maybe-soft text-maybe">Pickup needed</span>
                      ) : a.pickup === "none" ? (
                        <span className="badge">No pickup</span>
                      ) : (
                        <span className="badge bg-yes-soft text-yes">{a.pickup} going</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rooms, at a glance */}
            <div className="panel px-4 py-3 sm:px-5" aria-label="Sample room assignments">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="section-title">Rooms</h3>
                <p className="text-sm text-ink-3">
                  <span className="num font-semibold text-ink">19</span> families need one
                </p>
              </div>
              <dl className="mt-3 space-y-2.5 text-sm">
                {[
                  ["Clarks Inn", 12, 10],
                  ["Upstairs at home", 3, 3],
                  ["Gupta ji's guest house", 6, 4],
                ].map(([place, total, used]) => (
                  <div key={place as string} className="flex items-center gap-3">
                    <dt className="min-w-0 flex-1 truncate text-ink-2">{place}</dt>
                    <dd className="flex shrink-0 items-center gap-[3px] sm:gap-1" aria-label={`${used} of ${total} rooms assigned`}>
                      {Array.from({ length: total as number }, (_, k) => (
                        <span key={k} className={`size-2 rounded-[2px] sm:size-2.5 ${k < (used as number) ? "bg-mehendi" : "border border-line-strong"}`} />
                      ))}
                      <span className="num ml-1.5 w-9 text-right text-xs text-ink-3">
                        {used}/{total}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
