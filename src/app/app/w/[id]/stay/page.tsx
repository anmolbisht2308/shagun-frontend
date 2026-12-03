import type { Metadata } from "next";
import { Stay } from "@/components/dashboard/Stay";

export const metadata: Metadata = { title: "Arrivals & rooms", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function StayPage() {
  return <Stay />;
}
