import type { Metadata } from "next";
import { RecoverForm } from "@/components/setup/AuthForms";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function RecoverPage() {
  return <RecoverForm />;
}
