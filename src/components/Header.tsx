"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./Auth";
import { Logo } from "./Logo";

/* The family's header. Guests never see it (invitations are full-screen cards). */
export function Header() {
  const path = usePathname();
  const { user, ready, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  if (path.startsWith("/i/")) return null;
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={user ? "/app" : "/"} aria-label="Shagun home" className="shrink-0 rounded-md">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {!ready ? (
            <span className="h-9 w-24" />
          ) : user ? (
            <>
              {!path.startsWith("/app") && (
                <Link href="/app" className="btn-primary">
                  My weddings
                </Link>
              )}
              <div ref={ref} className="relative">
                <button onClick={() => setOpen(!open)} aria-label="Account" aria-expanded={open} className="grid size-9 place-items-center rounded-full bg-kumkum font-semibold text-white">
                  {(user.name || user.phone).slice(0, 1).toUpperCase()}
                </button>
                {open && (
                  <div className="rise absolute right-0 top-11 z-50 w-56 rounded-lg border border-line bg-card p-1 shadow-pop">
                    <p className="truncate px-3 pb-1 pt-2 text-sm font-semibold">{user.name}</p>
                    <p className="px-3 pb-2 text-xs text-ink-3">+91 {user.phone}</p>
                    <Link href="/app" onClick={() => setOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-sunk">
                      My weddings
                    </Link>
                    <Link href="/app/account" onClick={() => setOpen(false)} className="block rounded-md px-3 py-2 text-sm hover:bg-sunk">
                      Account & password
                    </Link>
                    <button onClick={() => logout("/")} className="block w-full rounded-md px-3 py-2 text-left text-sm text-no hover:bg-no-soft">
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-quiet">
                Log in
              </Link>
              <Link href="/signup" className="btn-kumkum">
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
