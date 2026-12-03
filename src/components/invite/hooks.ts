"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

/* The current minute, ticking on the phone. The server renders null so hydration never disagrees about the time. */
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 20_000);
  return () => clearInterval(id);
};
const minuteNow = () => Math.floor(Date.now() / 60_000);
const serverMinute = () => null;
export const useMinute = () => useSyncExternalStore(subscribe, minuteNow, serverMinute);

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(reducedQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export const useReducedMotionPref = () =>
  useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false
  );

/* Card sections rise in as they scroll into view. Everything is visible until the guest first scrolls; only then are
   the sections still below the screen tucked away (they're off screen, so nothing flickers) and revealed one by one.
   A slow phone that never runs this script, a screenshot and reduced motion all simply see the whole card. */
export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia(reducedQuery).matches) return;
    let io: IntersectionObserver | null = null;
    const arm = () => {
      window.removeEventListener("scroll", arm);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).dataset.rv = "on";
            io?.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -6% 0px" }
      );
      for (const n of el.querySelectorAll<HTMLElement>("[data-rv]")) {
        if (n.getBoundingClientRect().top > window.innerHeight) {
          n.dataset.rv = "off";
          io.observe(n);
        }
      }
    };
    window.addEventListener("scroll", arm, { passive: true });
    return () => {
      window.removeEventListener("scroll", arm);
      io?.disconnect();
    };
  }, [root]);
}

/** Tailwind classes for a [data-rv] section (see useScrollReveal). */
export const RV = "transition-[opacity,translate] duration-700 ease-out data-[rv=off]:translate-y-6 data-[rv=off]:opacity-0 motion-reduce:transition-none";

/** The reply section on screen. Next can keep the previous page alive but hidden after a navigation (e.g. the general
    card behind a guest's card), so there may be two #reply elements; the visible one is the one that matters. */
export const visibleReply = () => [...document.querySelectorAll<HTMLElement>("#reply")].find((el) => el.offsetParent !== null || el.getClientRects().length > 0) ?? null;
