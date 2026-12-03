import { Mark } from "@/components/Logo";
import { HeroCta } from "./HeroCta";
import { PhoneInvite } from "./PhoneInvite";
import { Ticks } from "./Section";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-8 lg:pb-20 lg:pt-16">
        <div className="lg:pr-6">
          <p className="rise flex flex-wrap items-center gap-x-3 gap-y-1">
            <span lang="hi" className="font-serif text-base text-kumkum">
              ॥ शुभ विवाह ॥
            </span>
            <span className="eyebrow">Wedding invitations &amp; RSVPs</span>
          </p>
          <h1 id="hero-title" className="rise mt-4 font-display text-[2.35rem] leading-[1.08] text-ink sm:text-[3.3rem] lg:text-[3.6rem]" style={{ ["--d" as string]: "80ms" }}>
            Send the card on WhatsApp. Know who&rsquo;s coming to every function.
          </h1>
          <p className="rise mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ink-2 sm:text-lg" style={{ ["--d" as string]: "160ms" }}>
            Make a beautiful invitation in English or Hindi and send each family their own link. They reply for the mehendi, the sangeet and the shaadi separately: how many people, veg or Jain, which train, and whether they need a room.
          </p>
          <div className="rise mt-7" style={{ ["--d" as string]: "240ms" }}>
            <HeroCta />
          </div>
          <dl className="rise mt-8 grid max-w-lg grid-cols-3 border-y border-line text-sm" style={{ ["--d" as string]: "320ms" }}>
            {[
              ["Free", "up to 100 families"],
              ["No app", "opens in WhatsApp"],
              ["Private", "numbers stay with you"],
            ].map(([k, v], i) => (
              <div key={k} className={`py-3 ${i ? "border-l border-line pl-3 sm:pl-4" : "pr-3"}`}>
                <dt className="font-semibold text-ink">{k}</dt>
                <dd className="text-xs leading-snug text-ink-3 sm:text-[13px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem]">
          {/* the envelope the card came in */}
          <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-x-0 top-[5rem] hidden h-[26rem] w-full sm:block">
            <rect x="1" y="1" width="398" height="298" rx="6" fill="#f4ede1" stroke="#d9c9b0" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M1 1 L200 150 L399 1" fill="none" stroke="#d9c9b0" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M1 299 L160 130 M399 299 L240 130" fill="none" stroke="#eadfcf" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>

          <PhoneInvite />

          {/* what the family sent, and what came back */}
          <div aria-hidden className="rise absolute left-0 top-[6.5rem] z-10 hidden w-[13.5rem] rounded-lg rounded-tr-none bg-[#d9fdd3] p-2.5 text-[12.5px] leading-snug text-[#1f1a17] shadow-pop sm:block lg:-left-6 xl:-left-16" style={{ ["--d" as string]: "1100ms" }}>
            <p>Namaste Gupta ji! Aditi and Rohan&rsquo;s wedding card, with every function and the venue maps:</p>
            <p className="mt-1 break-all text-[#027eb5] underline">…/i/aditi-weds-rohan/gupta</p>
            <p>Please tell us who is coming.</p>
            <p className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-[#667781]">
              7:12 pm <Ticks />
            </p>
          </div>
          <div className="rise absolute left-1/2 top-[32.75rem] z-10 sm:top-[30.5rem] w-[16.5rem] -translate-x-1/2 rounded-lg border border-line bg-card p-3 shadow-pop sm:left-auto sm:right-0 sm:translate-x-0 lg:-right-2" style={{ ["--d" as string]: "1700ms" }}>
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <Mark size={18} /> Gupta family replied
              <span className="ml-auto text-[11px] font-normal text-ink-3">just now</span>
            </p>
            <p className="mt-1.5 text-[12.5px] leading-snug text-ink-2">
              <span className="font-semibold text-yes">4 coming</span> to the wedding, 2 to the sangeet. Veg. Train to Bareilly Jn, needs a pickup.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
