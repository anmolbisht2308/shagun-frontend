import Link from "next/link";
import type { ReactNode } from "react";
import { SectionHead } from "./Section";

export type QA = { q: string; a: ReactNode };

export const LANDING_FAQ: QA[] = [
  { q: "Do guests need to download an app?", a: "No. The link opens in WhatsApp’s own browser, or in Chrome or Safari. No app, no sign-up, no password. Nani ji just taps it." },
  {
    q: "Does Shagun send WhatsApp messages for me?",
    a: "No. When you send a family their invitation, Shagun opens WhatsApp with their message and personal link already typed in. You check it and press send yourself, from your own number, so it comes from you.",
  },
  { q: "Is it free?", a: "Yes, for up to 100 invitations. One invitation is one family or household, so that is usually 300 to 400 people. For longer lists, Shagun Plus will be a one-time payment per wedding. It is coming soon, and nothing is charged today." },
  {
    q: "Who can see our guests’ phone numbers?",
    a: "Only your family: you and the co-hosts you add. Guests never see each other’s numbers. Shagun does not sell or share them with anyone, and we don’t message your guests.",
  },
  {
    q: "Can I print a QR code on the paper card?",
    a: "Yes. Turn on open RSVP and print the QR for your wedding’s general link. Anyone who scans it can open the card and add their reply, and they appear in your list.",
  },
  { q: "Can the bride’s and groom’s families both use it?", a: "Yes. Each family can run its own guest list, or one of you can add the other side’s people as co-hosts on the same wedding." },
];

const SAMPLE_INTRO = (
  <p>
    The quickest answer to most of them is the{" "}
    <Link href="/i/aditi-weds-rohan" className="font-semibold text-kumkum underline underline-offset-4">
      sample invitation
    </Link>
    . Open it on your phone and see what your guests will see.
  </p>
);

export function Faq({ items = LANDING_FAQ, title = "Questions families ask us", intro = SAMPLE_INTRO }: { items?: QA[]; title?: string; intro?: ReactNode }) {
  return (
    <section aria-labelledby="faq-title" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHead id="faq-title" eyebrow="Questions" hindi="सवाल-जवाब" title={title}>
          {intro}
        </SectionHead>
        <div className="border-t border-line-strong">
          {items.map((it) => (
            <details key={it.q} className="group border-b border-line-strong">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 text-left text-[1.05rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {it.q}
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-ink-2 transition-transform duration-200 group-open:rotate-45">
                  <svg viewBox="0 0 12 12" width="12" height="12">
                    <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <div className="pb-5 pr-10 leading-relaxed text-ink-2">{it.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
