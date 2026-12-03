import type { Metadata } from "next";
import { SignupForm } from "@/components/setup/AuthForms";

export const metadata: Metadata = { title: "Create your account", description: "Start your wedding on Shagun: personal WhatsApp invitations, RSVPs per function and headcounts for the caterer." };

export default function SignupPage() {
  return <SignupForm />;
}
