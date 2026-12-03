import { QRCodeSVG } from "qrcode.react";
import { Diya, Kalash, Lotus } from "@/components/ui/Ornaments";
import { SITE_URL } from "@/lib/site";
import { SectionHead } from "./Section";

const PASTED = ["# Lucknow relatives", "Sharma family 98390 12345 x5", "Neha Verma - +91 98111-22334", "Tiwari uncle (4) 9839012345", "Mama ji, 98765 43210"];
const PARSED: [string, string, string][] = [
  ["Sharma family", "5 people", "Lucknow relatives"],
  ["Neha Verma", "", "Lucknow relatives"],
  ["Tiwari uncle", "4 people", "Lucknow relatives"],
  ["Mama ji", "", "Lucknow relatives"],
];

const REGISTER: [string, string, string][] = [
  ["Mama ji", "₹21,000", "Gold chain"],
  ["Gupta family", "₹5,100", ""],
  ["Sharma ji (Lko)", "₹11,000", ""],
  ["Neha's college friends", "", "Dinner set"],
  ["Tiwari uncle", "₹2,100", ""],
];

export function Features() {
  return (
    <section aria-labelledby="features-title" className="border-b border-line bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHead id="features-title" eyebrow="What's inside" hindi="सब कुछ एक जगह" title="Made for the week before the wedding, when everyone is asking you everything." />

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Paste the list */}
          <article className="rounded-xl border border-line bg-paper p-5 sm:p-7 lg:col-span-7">
            <h3 className="font-display text-[1.45rem] leading-tight text-ink">Paste the guest list the way you have it</h3>
            <p className="mt-2 max-w-md text-ink-2">From WhatsApp, phone notes or an Excel column. A line starting with # becomes a group. &ldquo;x5&rdquo; or &ldquo;(4)&rdquo; becomes the number of people.</p>
            <div className="mt-6 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
              <pre className="overflow-hidden whitespace-pre-wrap break-words rounded-md border border-line-strong bg-card p-3 font-sans text-[12.5px] leading-relaxed text-ink-2">
                {PASTED.join("\n")}
              </pre>
              <svg aria-hidden viewBox="0 0 24 24" width="24" height="24" className="mx-auto rotate-90 text-gold sm:rotate-0">
                <path d="M4 12h15M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <ul className="divide-y divide-line rounded-md border border-line bg-card text-[12.5px]">
                {PARSED.map(([n, p, g]) => (
                  <li key={n} className="px-3 py-1.5">
                    <span className="font-semibold text-ink">{n}</span>
                    <span className="block text-[11px] text-ink-3">
                      {[p, g].filter(Boolean).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* The shagun register, kept like a bahi-khata */}
          <article className="relative overflow-hidden rounded-xl bg-[#8f1a1f] p-5 text-[#fbf1d6] sm:p-7 lg:col-span-5">
            <div aria-hidden className="absolute inset-y-0 left-3 w-px bg-[#f0c75a]/40" />
            <div aria-hidden className="absolute inset-y-0 left-4 w-px bg-[#f0c75a]/25" />
            <div className="pl-3">
              <p lang="hi" className="font-serif text-sm text-[#f0c75a]">
                शगुन बही
              </p>
              <h3 className="mt-1 font-display text-[1.45rem] leading-tight text-white">The shagun register, on the wedding night</h3>
              <p className="mt-2 text-[#f6dfc0]">Whoever is holding the envelopes notes each one as it comes. Later, the list is there for thank-you calls.</p>
              <div className="mt-5 rounded-md bg-[#fbf1d6] px-3 py-2 text-[#3b1a0a]">
                <ul className="divide-y divide-dashed divide-[#d9b98a] text-[13px]">
                  {REGISTER.map(([n, amt, gift]) => (
                    <li key={n} className="flex items-baseline gap-2 py-1.5">
                      <span className="min-w-0 flex-1 truncate">{n}</span>
                      {gift && <span className="shrink-0 text-[11.5px] text-[#7f5d0c]">{gift}</span>}
                      {amt && <span className="num shrink-0 font-semibold">{amt}</span>}
                    </li>
                  ))}
                </ul>
                <p className="mt-1 flex items-baseline justify-between border-t-2 border-double border-[#7f5d0c] pt-1.5 text-[13px] font-semibold">
                  <span>64 entries so far</span>
                  <span className="num">₹1,48,300</span>
                </p>
              </div>
            </div>
          </article>

          {/* Co-hosts */}
          <article className="rounded-xl border border-line p-5 sm:p-6 lg:col-span-4">
            <div className="flex -space-x-2" aria-hidden>
              {[
                ["M", "#b0175f"],
                ["V", "#4e6b2f"],
                ["R", "#7f5d0c"],
              ].map(([l, c]) => (
                <span key={l} className="grid size-10 place-items-center rounded-full border-2 border-white font-semibold text-white" style={{ background: c }}>
                  {l}
                </span>
              ))}
            </div>
            <h3 className="mt-4 font-display text-[1.3rem] leading-tight text-ink">Your brother and mama ji can help</h3>
            <p className="mt-2 text-ink-2">They make a free account, you add them by phone number, and they see the same lists on their own phone. The person doing pickups knows every train time.</p>
          </article>

          {/* Announcements */}
          <article className="rounded-xl border border-line p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-start gap-3 rounded-md border-l-[3px] border-marigold bg-gold-soft px-3 py-2.5 text-[13px] leading-snug text-ink">
              <Diya className="-mt-1 size-8 shrink-0" />
              <span>Shuttle from Clarks Inn to the resort every 30 minutes from 6 pm on 14 Feb.</span>
            </div>
            <h3 className="mt-4 font-display text-[1.3rem] leading-tight text-ink">One update, on every card</h3>
            <p className="mt-2 text-ink-2">Venue changed, shuttle timings, parking. Post a short note once and every family sees it on their invitation.</p>
          </article>

          {/* QR for the printed card */}
          <article className="flex gap-4 rounded-xl border border-line p-5 sm:p-6 lg:col-span-4">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[1.3rem] leading-tight text-ink">A QR for the printed card</h3>
              <p className="mt-2 text-ink-2">Printing cards for the elders too? Turn on open RSVP and put this code on the back. Anyone who scans it can reply.</p>
            </div>
            <div className="shrink-0 self-start rounded-md border border-line bg-white p-2">
              <QRCodeSVG value={`${SITE_URL}/i/aditi-weds-rohan`} size={76} fgColor="#1f1a17" level="M" title="QR code for the sample invitation" />
            </div>
          </article>
        </div>

        {/* the small print */}
        <ul className="mt-10 grid gap-x-8 gap-y-4 border-t border-line pt-8 text-sm text-ink-2 sm:grid-cols-3">
          <li className="flex gap-3">
            <Lotus className="h-6 w-9 shrink-0" />
            <span>
              <span className="font-semibold text-ink">Per function invites.</span> Office friends get the reception only; family gets everything.
            </span>
          </li>
          <li className="flex gap-3">
            <Kalash className="h-7 w-9 shrink-0" />
            <span>
              <span className="font-semibold text-ink">See who opened it.</span> Know whom to call before Thursday, not after.
            </span>
          </li>
          <li className="flex gap-3">
            <Diya className="h-7 w-9 shrink-0" />
            <span>
              <span className="font-semibold text-ink">Download for the caterer.</span> Counts and lists as a spreadsheet, whenever you need them.
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
