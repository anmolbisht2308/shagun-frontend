import type { Metadata } from "next";
import { SendScreen } from "@/components/guests/SendScreen";

export const metadata: Metadata = { title: "Send invitations", robots: { index: false } };

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;

export default function SendPage() {
  return <SendScreen />;
}
