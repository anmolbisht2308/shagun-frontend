"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type ApiError, type Guest } from "@/lib/api";

/** The wedding's guest list, with a local setter for optimistic updates. */
export function useGuests(weddingId: string) {
  const [guests, setGuests] = useState<Guest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(
    () =>
      api<{ items: Guest[] }>(`/api/weddings/${weddingId}/guests`).then(
        (r) => {
          setGuests(r.items);
          setError(null);
        },
        (e: ApiError) => setError(e.message)
      ),
    [weddingId]
  );
  useEffect(() => {
    let live = true;
    api<{ items: Guest[] }>(`/api/weddings/${weddingId}/guests`).then(
      (r) => live && setGuests(r.items),
      (e: ApiError) => live && setError(e.message)
    );
    return () => {
      live = false;
    };
  }, [weddingId]);
  return { guests, setGuests, error, reload };
}
