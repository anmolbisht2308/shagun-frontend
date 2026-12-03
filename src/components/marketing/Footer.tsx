import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Diya } from "@/components/ui/Ornaments";
import { HeroCta } from "./HeroCta";

/** The closing band and footer shared by the landing and pricing pages. Needs OrnamentDefs on the page. */
export function ClosingCta() {
  return (
    <section aria-labelledby="closing-title" className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-20">
        <Diya className="h-20 w-20" />
        <h2 id="closing-title" className="mt-3 font-display text-[1.9rem] leading-tight text-ink sm:text-[2.4rem]">
          The first 100 invitations are on us.
        </h2>
        <p className="mt-3 max-w-lg text-ink-2 sm:text-[1.05rem]">Make the card tonight, send it to Nani ji tomorrow morning, and have a number for the caterer by Thursday.</p>
        <div className="mt-7 flex w-full justify-center">
          <HeroCta center />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr] sm:px-6">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-ink-2">Wedding invitations, RSVPs and guest care for Indian families. Your guests&rsquo; numbers are seen only by your family, and never sold.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-8 text-sm sm:justify-self-end">
          {[
            ["/pricing", "Pricing"],
            ["/i/aditi-weds-rohan", "Sample invitation"],
            ["/signup", "Start free"],
            ["/login", "Log in"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-10 items-center text-ink-2 underline-offset-4 hover:text-ink hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-ink-3 sm:px-6">
          <span>© 2026 Shagun. Made in India.</span>
          <span lang="hi" className="font-serif text-sm text-gold-ink">
            ॥ शुभमस्तु ॥
          </span>
        </p>
      </div>
    </footer>
  );
}
