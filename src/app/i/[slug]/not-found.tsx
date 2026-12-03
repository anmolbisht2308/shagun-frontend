import type { Metadata } from "next";
import { InviteMissing } from "@/components/invite/InviteStates";

export const metadata: Metadata = { title: { absolute: "Invitation not found" }, robots: { index: false, follow: false } };

export default function InviteNotFound() {
  return <InviteMissing kind="missing" />;
}
