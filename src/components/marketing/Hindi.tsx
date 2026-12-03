import { Ganesh } from "@/components/ui/Ornaments";
import { SectionHead } from "./Section";

const HI_EVENTS = [
  ["मेहंदी", "शुक्रवार, 12 फ़रवरी", "4:00 pm"],
  ["संगीत संध्या", "शनिवार, 13 फ़रवरी", "7:00 pm"],
  ["शुभ विवाह", "रविवार, 14 फ़रवरी", "8:00 pm"],
];

/** Hindi support, shown rather than claimed: the same card set in Devanagari, on the Neel theme. */
export function Hindi() {
  return (
    <section aria-labelledby="hindi-title" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
        <div>
          <SectionHead id="hindi-title" eyebrow="Hindi or English" hindi="हिंदी या अंग्रेज़ी" title="Nani ji reads Hindi. So can the card.">
            <p>Choose Hindi when you make the card. The blessing, the names, the parents and every function are written in proper Devanagari, not Hinglish. Or keep it in English for Rohan&rsquo;s office friends.</p>
            <p className="mt-4">
              Dates read the way they would on a card from home: <span lang="hi" className="font-serif text-ink">शुक्रवार, 12 फ़रवरी</span>.
            </p>
          </SectionHead>
        </div>

        <div data-theme="neel" lang="hi" className="relative overflow-hidden rounded-xl px-5 py-8 text-center shadow-[0_30px_60px_-30px_rgb(20_29_74/0.7)] sm:px-10 sm:py-10">
          <div aria-hidden className="pointer-events-none absolute inset-2.5 rounded-lg border border-[var(--inv-gold)]/50" />
          <div aria-hidden className="pointer-events-none absolute inset-4 rounded-md border border-[var(--inv-gold)]/25" />
          <Ganesh className="mx-auto h-12 w-12" color="var(--inv-gold)" />
          <p className="mt-2 font-serif text-sm text-[var(--inv-ink-2)]">॥ श्री गणेशाय नमः ॥</p>
          <p className="mx-auto mt-4 max-w-sm font-serif text-[15px] leading-relaxed text-[var(--inv-ink-2)]">ईश्वर की असीम कृपा और बड़ों के आशीर्वाद से, हमारी सुपुत्री</p>
          <p className="mt-3 font-serif text-sm text-[var(--inv-ink-2)]">आयुष्मती</p>
          <p className="font-display text-[2.4rem] leading-tight text-[var(--inv-accent)]">अदिति</p>
          <p className="font-serif text-sm text-[var(--inv-gold)]">संग</p>
          <p className="font-serif text-sm text-[var(--inv-ink-2)]">चिरंजीव</p>
          <p className="font-display text-[2.4rem] leading-tight text-[var(--inv-accent)]">रोहन</p>
          <p className="mx-auto mt-3 max-w-sm font-serif text-[15px] leading-relaxed text-[var(--inv-ink-2)]">के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं</p>
          <ul className="mx-auto mt-6 max-w-sm divide-y divide-[var(--inv-gold)]/30 border-y border-[var(--inv-gold)]/30 text-left">
            {HI_EVENTS.map(([t, d, h]) => (
              <li key={t} className="flex items-baseline justify-between gap-3 py-2">
                <span className="font-serif text-base text-[var(--inv-ink)]">{t}</span>
                <span className="text-right text-[13px] leading-snug text-[var(--inv-ink-2)]">
                  {d}
                  <br />
                  {h}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm font-semibold text-[var(--inv-ink)]">कितने लोग आएँगे?</p>
          <div className="mt-2 flex justify-center gap-2" aria-hidden>
            {["1", "2", "3", "4", "5+"].map((n) => (
              <span key={n} className={`grid size-10 place-items-center rounded-full border text-sm font-semibold ${n === "4" ? "border-transparent bg-[var(--inv-accent)] text-[var(--inv-on-accent)]" : "border-[var(--inv-gold)]/50 text-[var(--inv-ink)]"}`}>
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
