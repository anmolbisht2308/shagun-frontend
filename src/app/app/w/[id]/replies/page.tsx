import type { Metadata } from "next";
import { Headcount } from "@/components/dashboard/Headcount";

export const metadata: Metadata = { title: "Headcount", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function HeadcountPage() {
  return <Headcount />;
}
