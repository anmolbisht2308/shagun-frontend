import type { Metadata } from "next";
import { NewWedding } from "@/components/setup/NewWedding";

export const metadata: Metadata = { title: "New wedding", robots: { index: false } };

export default function NewWeddingPage() {
  return <NewWedding />;
}

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;
