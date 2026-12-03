"use client";

import { use, type ReactNode } from "react";
import { WeddingProvider } from "./WeddingContext";
import { WeddingNav } from "./WeddingNav";

export function WeddingShell({ params, children }: { params: Promise<{ id: string }>; children: ReactNode }) {
  const { id } = use(params);
  return (
    <WeddingProvider id={id}>
      <WeddingNav />
      <div className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 print:max-w-none print:p-0">{children}</div>
    </WeddingProvider>
  );
}
