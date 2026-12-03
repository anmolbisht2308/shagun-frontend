import type { Metadata } from "next";
import { MyWeddings } from "@/components/setup/MyWeddings";

export const metadata: Metadata = { title: "My weddings", robots: { index: false } };

export default function MyWeddingsPage() {
  return <MyWeddings />;
}

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;
