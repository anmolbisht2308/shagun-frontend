"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { coupleName, dateLong } from "@/lib/format";
import { inviteUrl } from "@/lib/site";
import { useWedding } from "./WeddingContext";

const TABS = [
  ["", "Overview"],
  ["/guests", "Guests"],
  ["/send", "Send"],
  ["/replies", "Headcount"],
  ["/stay", "Arrivals & rooms"],
  ["/shagun", "Shagun"],
  ["/invite", "Invitation"],
] as const;

/** Wedding header + tab strip for every /app/w/[id] page. Scrolls sideways on phones. */
export function WeddingNav() {
  const { wedding } = useWedding();
  const path = usePathname();
  const [now] = useState(() => Date.now());
  const base = `/app/w/${wedding._id}`;
  const first = wedding.events[0]?.startsAt;
  const days = first ? Math.ceil((new Date(first).getTime() - now) / 86_400_000) : null;
  return (
    <div className="border-b border-line bg-paper print:hidden">
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <p className="eyebrow">
              {first ? dateLong(first) : "Dates not set"}
              {days != null && days > 0 ? ` · ${days} days to go` : ""}
            </p>
            <h1 className="page-title mt-1">{coupleName(wedding)}</h1>
          </div>
          <a href={inviteUrl(wedding.slug)} target="_blank" rel="noreferrer" className="btn-ghost">
            View invitation ↗
          </a>
        </div>
        <nav aria-label="Wedding sections" className="no-scrollbar -mx-4 mt-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {TABS.map(([href, label]) => {
            const to = base + href;
            const on = href === "" ? path === base : path.startsWith(to);
            return (
              <Link
                key={href}
                href={to}
                aria-current={on ? "page" : undefined}
                className={`shrink-0 border-b-2 px-3 pb-2.5 pt-1 text-sm font-semibold transition-colors ${on ? "border-kumkum text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
