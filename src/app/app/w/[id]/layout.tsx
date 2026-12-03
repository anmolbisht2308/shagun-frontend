import { Suspense } from "react";
import { WeddingShell } from "@/components/host/WeddingShell";

/* Server shell: the params promise is unwrapped inside the client shell, under Suspense, so the static
   part of the page (header + skeleton) can be prerendered for instant navigation. */
export default function WeddingLayout({ children, params }: LayoutProps<"/app/w/[id]">) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6" aria-busy="true">
          <div className="skeleton h-8 w-64" />
          <div className="skeleton mt-4 h-10 w-full max-w-xl" />
          <div className="skeleton mt-6 h-48" />
        </main>
      }
    >
      <WeddingShell params={params}>{children}</WeddingShell>
    </Suspense>
  );
}

// Rendered after the browser-side session check (see app/app/layout.tsx), so not validated for instant navigation.
export const instant = false;
