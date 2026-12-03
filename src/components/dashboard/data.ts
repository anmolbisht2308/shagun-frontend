"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type Guest, type Rsvp } from "@/lib/api";

/** GET a path once per change of `path`; `reload()` fetches again and resolves when fresh data is in. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path).then(
      (d) => {
        if (!live) return;
        setData(d);
        setError(null);
      },
      (e: ApiError) => live && setError(e.message)
    );
    return () => {
      live = false;
    };
  }, [path]);
  const reload = useCallback(async () => {
    if (!path) return;
    try {
      setData(await api<T>(path));
      setError(null);
    } catch (e) {
      setError((e as ApiError).message);
    }
  }, [path]);
  return { data, error, reload, setData };
}

/** People in a family who said yes to at least one function (the biggest yes count). */
export const comingPeople = (g: Pick<Guest, "rsvp">) => Math.max(0, ...(g.rsvp?.events ?? []).filter((e) => e.status === "yes").map((e) => e.count ?? 1));

/** How many beds a family will need: who said yes, else who said maybe, else the invitation's limit. */
export const partySize = (g: Pick<Guest, "rsvp" | "maxPeople">) => {
  const yes = comingPeople(g);
  if (yes) return yes;
  const maybe = Math.max(0, ...(g.rsvp?.events ?? []).filter((e) => e.status === "maybe").map((e) => e.count ?? 1));
  return maybe || g.maxPeople || 1;
};

export const DIETS: { key: string; label: string }[] = [
  { key: "veg", label: "Veg" },
  { key: "jain", label: "Jain" },
  { key: "nonveg", label: "Non-veg" },
  { key: "vegan", label: "Vegan" },
  { key: "none", label: "No preference" },
  { key: "not said", label: "Not said" },
];
export const dietLabel = (k?: string) => DIETS.find((d) => d.key === (k || "not said"))?.label ?? k ?? "Not said";

export const MODES: Record<string, string> = { train: "Train", flight: "Flight", car: "Car", bus: "Bus", local: "Local" };

export const SIDE_LABEL = { bride: "Bride's side", groom: "Groom's side", both: "Both sides" } as const;

/** yyyy-mm-dd of a moment in IST: used to group arrivals by day. */
export const istDay = (d: string | Date) => new Date(new Date(d).getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** tel: link for an Indian mobile number. */
export const telHref = (phone: string) => `tel:+91${phone.replace(/\D/g, "").slice(-10)}`;

/** Every guest's answer for one function. */
export const answerFor = (rsvp: Rsvp | undefined, key: string) => rsvp?.events.find((e) => e.key === key);

/**
 * Reads what a family types for a block of rooms:
 *   "201-210" / "201–210" → Room 201 … Room 210
 *   "A1-A6" → A1 … A6
 *   "201, 202, 205" or "Suite 1, Guest room" → each as written (numbers get "Room ")
 */
export function parseRoomLabels(input: string): string[] {
  const out: string[] = [];
  for (const raw of input.split(/[,\n]/)) {
    const part = raw.trim();
    if (!part) continue;
    const m = /^(.*?)(\d+)\s*(?:-|–|—|to)\s*(?:\1)?(\d+)$/i.exec(part);
    if (m) {
      const prefix = m[1].trim();
      const a = Number(m[2]);
      const b = Number(m[3]);
      if (b >= a && b - a < 200) {
        for (let n = a; n <= b; n++) out.push(prefix ? `${m[1]}${n}`.trim() : `Room ${n}`);
        continue;
      }
    }
    out.push(/^\d+$/.test(part) ? `Room ${part}` : part);
  }
  return out.map((l) => l.slice(0, 40));
}
