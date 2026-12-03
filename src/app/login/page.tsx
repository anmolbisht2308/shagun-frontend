import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/setup/AuthForms";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-12 max-w-[30rem] px-4"><div className="skeleton h-72 rounded-xl" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
