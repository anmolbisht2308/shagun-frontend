"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, type Wedding } from "@/lib/api";

type Ctx = { wedding: Wedding; setWedding: (w: Wedding) => void; reload: () => Promise<void> };
const WeddingCtx = createContext<Ctx | null>(null);

/** The wedding being managed under /app/w/[id]. Every host page reads it from here (one fetch per visit). */
export function useWedding() {
  const c = useContext(WeddingCtx);
  if (!c) throw new Error("useWedding must be used under /app/w/[id]");
  return c;
}

export function WeddingProvider({ id, children }: { id: string; children: ReactNode }) {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(
    () =>
      api<{ wedding: Wedding }>(`/api/weddings/${id}`).then(
        (r) => {
          setWedding(r.wedding);
          setError(null);
        },
        (e: ApiError) => setError(e.message)
      ),
    [id]
  );
  useEffect(() => {
    let live = true;
    api<{ wedding: Wedding }>(`/api/weddings/${id}`).then(
      (r) => live && setWedding(r.wedding),
      (e: ApiError) => live && setError(e.message)
    );
    return () => {
      live = false;
    };
  }, [id]);
  if (error)
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="page-title">Wedding not found</p>
        <p className="mt-2 text-ink-2">{error}</p>
        <a href="/app" className="btn-primary mt-6">
          Back to my weddings
        </a>
      </main>
    );
  if (!wedding)
    return (
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6" aria-busy="true">
        <div className="skeleton h-8 w-64" />
        <div className="skeleton mt-4 h-10 w-full max-w-xl" />
        <div className="skeleton mt-6 h-48" />
      </main>
    );
  return <WeddingCtx.Provider value={{ wedding, setWedding, reload }}>{children}</WeddingCtx.Provider>;
}
