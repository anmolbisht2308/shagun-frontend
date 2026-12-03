import type { Metadata } from "next";
import { Overview } from "@/components/dashboard/Overview";

export const metadata: Metadata = { title: "Overview", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function WeddingOverviewPage() {
  return <Overview />;
}
