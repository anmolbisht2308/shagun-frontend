import type { Metadata } from "next";
import { Faq, type QA } from "@/components/marketing/Faq";
import { ClosingCta, Footer } from "@/components/marketing/Footer";
import { CardRule } from "@/components/marketing/Section";
import { StartLink } from "@/components/marketing/StartLink";
import { OrnamentDefs, Toran } from "@/components/ui/Ornaments";
import { SITE_NAME } from "@/lib/site";

const TITLE = "Pricing";
const IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Shagun: wedding invitations on WhatsApp, with RSVPs per function" };
const DESCRIPTION = "Shagun is free for up to 100 invitations, about 300 to 400 guests. Shagun Plus, a one-time payment per wedding for unlimited invitations, is coming soon. Guests never pay.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/pricing", title: `${TITLE} · Shagun`, description: DESCRIPTION, locale: "en_IN", images: [IMAGE] },
  twitter: { card: "summary_large_image", title: `${TITLE} · Shagun`, description: DESCRIPTION, images: [IMAGE] },
};

const INCLUDED = [
  "The invitation in four themes, in English or Hindi",
  "Every function with its venue, map link and dress code",
  "A personal link for each family, sent from your own WhatsApp",
  "Replies per function: people, veg or Jain, arrival, rooms",
  "Headcounts for the caterer, the arrivals board, room assignments",
  "The shagun register for the wedding night",
  "Co-hosts, announcements, a QR for printed cards, downloads",
];

const HOUSEHOLDS: [string, number][] = [
  ["Sharma family", 5],
  ["Neha Verma", 1],
  ["Mama ji’s family", 6],
];

const COMPARE: [string, string, string][] = [
  ["Invitations (families)", "Up to 100", "Unlimited"],
  ["Everything else", "Included", "Included"],
  ["Price", "₹0", "One-time, per wedding"],
  ["Guests pay", "Never", "Never"],
];

const PRICING_FAQ: QA[] = [
  {
    q: "What happens when I add the 101st invitation?",
    a: "Shagun tells you that you have reached the free limit and stops adding new invitations. Everything you have already sent keeps working, and replies keep coming in.",
  },
  { q: "Is Shagun Plus a subscription?", a: "No. It will be a single payment for one wedding. No monthly charge, nothing that renews." },
  { q: "How much will Shagun Plus cost?", a: "We are still setting the price. It will be shown on this page before anyone can pay for it. Nothing is charged today." },
  { q: "Do guests ever pay anything?", a: "Never. Guests open the card and reply for free, without an app or an account." },
  { q: "Who can see our guests’ phone numbers?", a: "Only your family: you and the co-hosts you add. Shagun does not sell or share them, and does not message your guests." },
];

export default function PricingPage() {
  return (
    <>
      <OrnamentDefs />
      <main>
        <section aria-labelledby="pricing-title" className="border-b border-line">
          <div className="mx-auto max-w-5xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
            <div className="mx-auto max-w-2xl text-center">
              <p className="flex items-center justify-center gap-3">
                <span aria-hidden className="h-px w-8 bg-gold" />
                <span className="eyebrow text-gold-ink">Pricing</span>
                <span lang="hi" className="font-serif text-sm text-gold-ink">
                  शुल्क
                </span>
                <span aria-hidden className="h-px w-8 bg-gold" />
              </p>
              <h1 id="pricing-title" className="mt-4 font-display text-[2.2rem] leading-[1.1] text-ink sm:text-[3rem]">
                Free for most weddings. One payment if the list is long.
              </h1>
              <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-2">No subscription, no charge per guest, and your guests never pay anything.</p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 md:items-stretch">
              {/* Free */}
              <article aria-labelledby="plan-free" className="flex flex-col rounded-xl border border-line-strong bg-card p-6 sm:p-8">
                <h2 id="plan-free" className="eyebrow text-ink-2">
                  Free
                </h2>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-[3rem] leading-none text-ink">₹0</span>
                  <span className="text-ink-3">for the whole wedding</span>
                </p>
                <p className="mt-4 text-lg font-semibold text-ink">Up to 100 invitations</p>
                <p className="text-sm text-ink-2">That is about 300 to 400 people, since one invitation is one family.</p>
                <CardRule className="my-6" />
                <ul className="space-y-2.5 text-[0.95rem] text-ink-2">
                  {INCLUDED.map((x) => (
                    <li key={x} className="flex gap-2.5">
                      <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" className="mt-1 shrink-0 text-yes">
                        <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {x}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-8">
                  <StartLink className="btn-kumkum min-h-12 w-full text-base" label="Make your invitation — free" />
                </div>
              </article>

              {/* Plus */}
              <article aria-labelledby="plan-plus" className="relative flex flex-col overflow-hidden rounded-xl border border-gold bg-gold-soft p-6 pt-[4.75rem] sm:p-8 sm:pt-24">
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden">
                  <Toran seed={8} className="-ml-[10%] block h-auto w-[120%] max-w-none" />
                </div>
                <h2 id="plan-plus" className="eyebrow text-gold-ink">
                  Shagun Plus
                </h2>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-[2.2rem] leading-tight text-ink">Price coming soon</span>
                </p>
                <p className="text-ink-3">One-time, per wedding</p>
                <p className="mt-4 text-lg font-semibold text-ink">Unlimited invitations</p>
                <p className="text-sm text-ink-2">For the big weddings: both sides, the whole mohalla, Papa&rsquo;s office and the school friends.</p>
                <CardRule className="my-6" />
                <ul className="space-y-2.5 text-[0.95rem] text-ink-2">
                  <li className="flex gap-2.5">
                    <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" className="mt-1 shrink-0 text-yes">
                      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Everything in Free
                  </li>
                  <li className="flex gap-2.5">
                    <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" className="mt-1 shrink-0 text-yes">
                      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    No limit on invitations for that wedding
                  </li>
                </ul>
                <p className="mt-6 rounded-md border border-dashed border-gold bg-card/70 px-3 py-2.5 text-sm text-ink-2">
                  You can&rsquo;t buy Plus yet. We will show the price here before anyone can pay, and nothing is charged today. Start on Free; your card and replies carry over.
                </p>
                <div className="mt-auto pt-8">
                  <button type="button" disabled className="btn-ghost min-h-12 w-full text-base">
                    Not available yet
                  </button>
                </div>
              </article>
            </div>

            {/* side by side, plainly */}
            <div className="mt-10 overflow-hidden rounded-lg border border-line bg-card">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Free and Shagun Plus compared</caption>
                <thead className="bg-sunk text-ink-2">
                  <tr>
                    <th scope="col" className="w-[38%] px-3 py-2.5 font-medium sm:px-5">
                      <span className="sr-only">Feature</span>
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold text-ink sm:px-5">
                      Free
                    </th>
                    <th scope="col" className="px-3 py-2.5 font-semibold text-ink sm:px-5">
                      Plus
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {COMPARE.map(([k, a, b]) => (
                    <tr key={k}>
                      <th scope="row" className="px-3 py-3 font-medium text-ink-2 sm:px-5">
                        {k}
                      </th>
                      <td className="px-3 py-3 text-ink sm:px-5">{a}</td>
                      <td className="px-3 py-3 text-ink sm:px-5">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* what counts as an invitation */}
        <section aria-labelledby="count-title" className="border-b border-line bg-card">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.1fr] md:items-center">
            <div>
              <h2 id="count-title" className="font-display text-[1.85rem] leading-tight text-ink sm:text-[2.2rem]">
                What counts as one invitation?
              </h2>
              <p className="mt-3 leading-relaxed text-ink-2 sm:text-[1.05rem]">
                One family or household: the people you would write on one envelope. Sharma ji, Sharma aunty and their three children are one invitation, not five. They reply once, with how many are coming to each function.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-paper p-4 sm:p-5">
              <ul className="space-y-2">
                {HOUSEHOLDS.map(([name, n]) => (
                  <li key={name} className="flex items-center gap-3 rounded-md border border-line bg-card px-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{name}</span>
                      <span className="flex gap-1 pt-1" aria-label={`${n} ${n === 1 ? "person" : "people"}`}>
                        {Array.from({ length: n }, (_, k) => (
                          <span key={k} aria-hidden className="size-2.5 rounded-full bg-marigold" />
                        ))}
                      </span>
                    </span>
                    <span className="badge shrink-0 bg-kumkum-soft text-kumkum-deep">1 invitation</span>
                  </li>
                ))}
              </ul>
              <p className="num mt-3 flex items-baseline justify-between border-t border-line-strong pt-3 text-sm text-ink-2">
                <span>12 people</span>
                <span className="font-semibold text-ink">3 invitations</span>
              </p>
            </div>
          </div>
        </section>

        <Faq items={PRICING_FAQ} title="About paying" intro={null} />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
