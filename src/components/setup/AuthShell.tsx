import type { ReactNode } from "react";
import { OrnamentDefs, Toran } from "@/components/ui/Ornaments";

/** The paper card every sign-in screen sits in: a thin toran across the top, then one short form. */
export function AuthShell({ title, lead, children, footer }: { title: string; lead?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[30rem] px-4 pb-16 pt-6 sm:pt-12">
      <OrnamentDefs />
      <div className="rise overflow-hidden rounded-xl border border-line bg-card shadow-[0_1px_2px_rgb(31_26_23/0.05)]">
        <Toran className="block h-16 w-full sm:h-20" seed={5} />
        <div className="px-5 pb-7 pt-3 sm:px-8 sm:pb-8">
          <h1 className="page-title">{title}</h1>
          {lead && <div className="mt-1.5 text-ink-2">{lead}</div>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
      {footer && <div className="mt-5 text-center text-sm text-ink-2">{footer}</div>}
    </main>
  );
}
