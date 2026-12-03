import type { Metadata } from "next";
import { GuestList } from "@/components/guests/GuestList";

export const metadata: Metadata = { title: "Guests", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function GuestsPage() {
  return <GuestList />;
}
