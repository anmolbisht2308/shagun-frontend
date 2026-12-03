import type { ReactNode } from "react";
import { Mark } from "@/components/Logo";
import { EventMark, Toran } from "@/components/ui/Ornaments";
import { SectionHead, Ticks } from "./Section";

function MiniCard() {
  return (
    <div data-theme="rani" className="relative mx-auto h-44 w-32 overflow-hidden rounded-md shadow-[0_12px_24px_-12px_rgb(74_15_28/0.6)]">
      <Toran seed={11} className="-ml-[60%] block h-auto w-[220%] max-w-none" />
      <div className="absolute inset-x-0 top-12 text-center">
        <p className="font-display text-[1.05rem] leading-tight text-[var(--inv-accent)]">
          Aditi
          <br />
          <span className="text-[0.7rem] text-[var(--inv-gold)]">&amp;</span>
          <br />
          Rohan
        </p>
        <p lang="hi" className="mt-1 font-serif text-[9px] text-[var(--inv-ink-2)]">
          ॥ शुभ विवाह ॥
        </p>
        <p className="mt-1.5 text-[8px] tracking-wider text-[var(--inv-ink-2)]">14 · 02 · 2027</p>
      </div>
    </div>
  );
}

function MiniSend() {
  return (
    <div className="mx-auto w-full max-w-[15rem] rounded-xl bg-[#efeae2] p-2.5">
      <div className="ml-auto w-[92%] overflow-hidden rounded-lg rounded-tr-none bg-[#d9fdd3] text-[11.5px] leading-snug text-ink">
        <div className="flex items-center gap-2 bg-[#cbefc4] p-1.5">
          <span data-theme="genda" className="grid size-9 shrink-0 place-items-center rounded">
            <Mark size={22} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-semibold">Aditi weds Rohan</span>
            <span className="block truncate text-[10px] text-[#54656f]">Your personal invitation</span>
          </span>
        </div>
        <p className="px-2 pb-1 pt-1.5">Namaste Sharma ji! Here is the card for Aditi&rsquo;s wedding.</p>
        <p className="flex items-center justify-end gap-1 px-2 pb-1.5 text-[9.5px] text-[#667781]">
          6:05 pm <Ticks />
        </p>
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] text-ink-3">
        <span className="flex-1">Message</span>
        <span className="grid size-6 place-items-center rounded-full bg-[#1e7a4c]" aria-hidden>
          <svg viewBox="0 0 12 12" width="10" height="10">
            <path d="M1 6h8M6 2.5L9.5 6 6 9.5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function MiniReplies() {
  const rows: [string, string, string][] = [
    ["Nani ji", "4 coming", "yes"],
    ["Sharma family", "5 coming", "yes"],
    ["Tiwari uncle", "Maybe", "maybe"],
  ];
  return (
    <ul className="mx-auto w-full max-w-[15rem] divide-y divide-line rounded-lg border border-line bg-card text-[12.5px]">
      {rows.map(([n, s, k], i) => (
        <li key={n} className="rise flex items-center gap-2 px-3 py-2" style={{ ["--d" as string]: `${i * 140}ms` }}>
          <span className="flex-1 truncate font-medium text-ink">{n}</span>
          <span className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${k === "yes" ? "bg-yes-soft text-yes" : "bg-maybe-soft text-maybe"}`}>{s}</span>
        </li>
      ))}
      <li className="flex items-center justify-between bg-sunk px-3 py-2 text-[11.5px] text-ink-2">
        <span>Wedding</span>
        <span className="num font-semibold text-ink">386 people</span>
      </li>
    </ul>
  );
}

const STEPS: { n: string; hi: string; title: string; body: ReactNode; art: ReactNode }[] = [
  {
    n: "1",
    hi: "१",
    title: "Make the card",
    body: "Pick a theme, add each function with its venue, map link and dress code. English or Hindi, with the Ganesh invocation at the top if you want it.",
    art: <MiniCard />,
  },
  {
    n: "2",
    hi: "२",
    title: "Send it on WhatsApp",
    body: "Every family gets their own link. Shagun opens WhatsApp with the message ready and addressed to them. You read it and press send.",
    art: <MiniSend />,
  },
  {
    n: "3",
    hi: "३",
    title: "Watch the replies come in",
    body: "They tap the link, no app or login, and answer for each function. You see who is coming, how many, and who hasn't opened it yet.",
    art: <MiniReplies />,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="border-b border-line bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHead id="how-title" eyebrow="How it works" hindi="कैसे होता है" title="Three steps. You can finish the first one tonight." />
        <ol className="mt-12 grid gap-12 md:grid-cols-3 md:gap-0">
          {STEPS.map((s, i) => (
            <li key={s.n} className={`flex flex-col ${i ? "md:border-l md:border-line md:pl-8" : ""} ${i < 2 ? "md:pr-8" : ""}`}>
              <div className="grid h-48 place-items-center rounded-lg bg-paper px-4">{s.art}</div>
              <p className="mt-6 flex items-baseline gap-3">
                <span lang="hi" aria-hidden className="font-serif text-3xl leading-none text-gold">
                  {s.hi}
                </span>
                <span className="eyebrow">Step {s.n}</span>
              </p>
              <h3 className="mt-2 font-display text-[1.45rem] leading-tight text-ink">{s.title}</h3>
              <p className="mt-2 text-ink-2">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-6 text-sm text-ink-2">
          <EventMark kind="ganesh" size={36} />
          <p className="min-w-0 flex-1">
            Have the guest list in your phone notes or an Excel file? Paste it in as it is. Shagun picks out the names, the numbers and the <span className="whitespace-nowrap">&ldquo;x4&rdquo;</span> for four people.
          </p>
        </div>
      </div>
    </section>
  );
}
