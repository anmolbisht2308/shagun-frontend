import type { Metadata } from "next";
import type { ReactNode } from "react";

/* Invitations are private: never indexed, never followed. Each page adds its own title and preview. */
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function InviteLayout({ children }: { children: ReactNode }) {
  return children;
}
