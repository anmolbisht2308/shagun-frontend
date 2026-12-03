import type { Metadata } from "next";
import { ShagunRegister } from "@/components/dashboard/Shagun";

export const metadata: Metadata = { title: "Shagun register", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function ShagunPage() {
  return <ShagunRegister />;
}
