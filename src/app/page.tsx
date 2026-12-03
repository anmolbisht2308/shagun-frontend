import type { Metadata } from "next";
import { Faq } from "@/components/marketing/Faq";
import { FamilySide } from "@/components/marketing/FamilySide";
import { Features } from "@/components/marketing/Features";
import { ClosingCta, Footer } from "@/components/marketing/Footer";
import { Hero } from "@/components/marketing/Hero";
import { Hindi } from "@/components/marketing/Hindi";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { Problem } from "@/components/marketing/Problem";
import { OrnamentDefs } from "@/components/ui/Ornaments";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/", title: SITE_TITLE, description: SITE_DESCRIPTION, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export default function Home() {
  return (
    <>
      <OrnamentDefs />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <FamilySide />
        <Features />
        <Hindi />
        <Faq />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
