import type { Metadata } from "next";
import Link from "next/link";
import { Diya, OrnamentDefs } from "@/components/ui/Ornaments";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <OrnamentDefs />
      <Diya className="h-28 w-28" />
      <p lang="hi" className="mt-2 font-serif text-base text-gold-ink">
        यह पन्ना नहीं मिला
      </p>
      <h1 className="mt-2 font-display text-[2rem] leading-tight text-ink sm:text-[2.5rem]">We couldn&rsquo;t find this page.</h1>
      <p className="mt-3 text-ink-2 sm:text-[1.05rem]">
        It may have moved, or the link got cut short when it was forwarded. If a family sent you an invitation, open it again from their WhatsApp message, or ask them to send the link once more.
      </p>
      <div className="mt-8 flex w-full flex-col justify-center gap-2.5 sm:w-auto sm:flex-row">
        <Link href="/" className="btn-kumkum min-h-12 px-6 text-base">
          Go to the home page
        </Link>
        <Link href="/i/aditi-weds-rohan" className="btn-ghost min-h-12 px-5 text-base">
          See a sample invitation
        </Link>
      </div>
    </main>
  );
}
