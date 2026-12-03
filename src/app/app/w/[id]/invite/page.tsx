import type { Metadata } from "next";
import { InviteEditor } from "@/components/setup/InviteEditor";

export const metadata: Metadata = { title: "Invitation", robots: { index: false } };

export default function InvitePage() {
  return <InviteEditor />;
}

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;
