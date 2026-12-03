import { SectionHead, Ticks } from "./Section";

const SHEET = [
  ["Sharma ji (Lko)", "98390 1…", "?", "4 or 5"],
  ["Bua ji + family", "", "haan", "ask Papa"],
  ["Tiwari uncle", "missing", "", "?"],
  ["Neha's college", "", "", "~10??"],
  ["Mama ji", "98111 2…", "haan", "6"],
];

const GROUPS = [
  ["Saxena Parivar", "214"],
  ["Shaadi planning (core)", "38"],
  ["Bareilly wale", "17"],
  ["Rohan side coordination", "9"],
];

/** The problem, told the way it actually happens: a sheet nobody trusts, too many groups, Bua ji, the caterer. */
export function Problem() {
  return (
    <section aria-labelledby="problem-title" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16">
        <div>
          <SectionHead id="problem-title" eyebrow="The guest list" hindi="मेहमानों की सूची" title="Right now it lives in one Excel sheet and fourteen WhatsApp groups.">
            <p>
              Papa has the Lucknow side. Mummy has the neighbours. Someone made <span className="font-semibold text-ink">Guests_FINAL_v3.xlsx</span> and nobody has opened it since. Bua ji calls every evening to ask{" "}
              <em className="font-serif not-italic text-ink">&ldquo;kitne log aa rahe hain?&rdquo;</em>, and the caterer wants one number by Thursday, veg and Jain separately.
            </p>
            <p className="mt-4">Shagun puts it all on one page. Each family replies to their own link, and the numbers add themselves up.</p>
          </SectionHead>
        </div>

        {/* the evidence, laid on the table */}
        <div className="relative grid gap-4 sm:grid-cols-[1.25fr_1fr] sm:gap-5" aria-label="How the guest list is kept today" role="img">
          <div className="sm:col-span-2 sm:-rotate-[0.6deg]">
            <div className="overflow-hidden rounded-md border border-line-strong bg-card shadow-[0_1px_0_rgb(31_26_23/0.04),0_10px_24px_-14px_rgb(31_26_23/0.3)]">
              <div className="flex items-center gap-2 border-b border-line bg-[#eef5ef] px-3 py-1.5 text-[11.5px] text-[#1e5b36]">
                <span className="grid size-4 place-items-center rounded-[3px] bg-[#1e7a4c] text-[9px] font-bold text-white">X</span>
                <span className="truncate font-semibold">Guests_FINAL_v3 (2).xlsx</span>
                <span className="ml-auto shrink-0 text-ink-3">Read-only</span>
              </div>
              <table className="w-full table-fixed border-collapse text-[12px] text-ink-2">
                <thead>
                  <tr className="bg-sunk text-left text-[11px] text-ink-3">
                    <th className="w-[38%] border-b border-r border-line px-2 py-1 font-medium">Name</th>
                    <th className="w-[22%] border-b border-r border-line px-2 py-1 font-medium">Phone</th>
                    <th className="border-b border-r border-line px-2 py-1 font-medium">Mehendi</th>
                    <th className="border-b border-line px-2 py-1 font-medium">Shaadi</th>
                  </tr>
                </thead>
                <tbody>
                  {SHEET.map((r) => (
                    <tr key={r[0]}>
                      {r.map((c, i) => (
                        <td key={i} className={`truncate border-b border-line px-2 py-1 ${i < 3 ? "border-r" : ""} ${c.includes("?") || c === "missing" ? "bg-no-soft text-no" : ""}`}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-card p-1.5 sm:rotate-[0.8deg]">
            <p className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">Chats</p>
            <ul>
              {GROUPS.map(([g, n]) => (
                <li key={g} className="flex items-center gap-2.5 border-t border-line px-2 py-2 first:border-t-0">
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-sunk text-[11px] font-semibold text-ink-2">
                    {g.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{g}</span>
                  <span className="rounded-full bg-[#25d366] px-1.5 text-[11px] font-semibold text-[#0b2e17]">{n}</span>
                </li>
              ))}
              <li className="border-t border-line px-2 py-2 text-[12px] text-ink-3">and ten more groups</li>
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl bg-[#efeae2] p-3">
              <p className="text-[11px] font-semibold text-[#b0175f]">Bua ji</p>
              <div className="mt-1 w-fit max-w-full rounded-lg rounded-tl-none bg-white px-2.5 py-1.5 text-[13px] leading-snug text-ink shadow-[0_1px_0_rgb(0_0_0/0.08)]">
                Beta, kitne log aa rahe hain? Halwai pooch raha hai.
                <span className="ml-2 inline-block text-[10px] text-[#667781]">11:42 pm</span>
              </div>
              <div className="ml-auto mt-1.5 w-fit max-w-full rounded-lg rounded-tr-none bg-[#d9fdd3] px-2.5 py-1.5 text-[13px] leading-snug text-ink">
                Bua ji, kal tak bata dete hain
                <span className="ml-2 inline-flex items-center gap-0.5 text-[10px] text-[#667781]">
                  11:50 pm <Ticks />
                </span>
              </div>
            </div>
            <div className="rotate-[-1.4deg] bg-[#fff3a6] px-4 py-3 shadow-[0_8px_16px_-10px_rgb(31_26_23/0.45)]">
              <p className="font-display text-[1.05rem] leading-snug text-[#4a3a05]">
                Caterer: final count by THURSDAY.
                <br />
                Veg / Jain alag se!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
