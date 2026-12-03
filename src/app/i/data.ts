import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { API_URL, type Invite } from "@/lib/api";
import { cityOf, couplePair, mainEvent, type PublicWedding } from "@/components/invite/copy";

/* The public wedding (no guest data), fetched on the server for link previews and the general card's first paint. */
async function fetchPublic(slug: string): Promise<PublicWedding | null> {
  "use cache";
  cacheLife("minutes");
  const res = await fetch(`${API_URL}/api/i/${encodeURIComponent(slug)}`, { signal: AbortSignal.timeout(4000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Shagun API answered ${res.status}`);
  return ((await res.json()) as Invite).wedding;
}

/** `down` when the API can't be reached; the page then loads the card on the phone instead. */
export async function getPublicWedding(slug: string): Promise<{ wedding: PublicWedding | null; down: boolean }> {
  try {
    return { wedding: await fetchPublic(slug), down: false };
  } catch {
    return { wedding: null, down: true };
  }
}

const ROBOTS: Metadata["robots"] = { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } };

/** "Aditi weds Rohan · 14 Feb 2027, Bareilly" */
export function weddingTitle(w: PublicWedding) {
  const [a, b] = couplePair(w);
  const main = mainEvent(w.events ?? []);
  const date = main ? new Date(main.startsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
  const city = cityOf(main);
  return `${a?.name || "Bride"} weds ${b?.name || "Groom"}${date ? ` · ${date}${city ? `, ${city}` : ""}` : ""}`;
}

export async function inviteMetadata(slug: string, personal: boolean): Promise<Metadata> {
  const { wedding } = await getPublicWedding(slug);
  if (!wedding) {
    const title = "A wedding invitation";
    const description = "Open the card to see the functions and reply.";
    return { title: { absolute: title }, description, robots: ROBOTS, openGraph: { title, description, type: "website" } };
  }
  const title = weddingTitle(wedding);
  const from = wedding.hosts ? ` With love from ${wedding.hosts}.` : "";
  const description = personal
    ? `Your personal invitation. Tap to see your functions and reply.${from}`
    : `You're invited to the wedding of ${couplePair(wedding).map((p) => p?.name).filter(Boolean).join(" & ")}. Tap to see the functions.${from}`;
  return {
    title: { absolute: title },
    description,
    robots: ROBOTS,
    openGraph: {
      title,
      description,
      type: "website",
      locale: wedding.language === "hi" ? "hi_IN" : "en_IN",
      siteName: "Shagun",
      // the personal page shares the general card's picture (file-based images don't reach child routes)
      ...(personal ? { images: [{ url: `/i/${encodeURIComponent(slug)}/opengraph-image`, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(personal ? { images: [`/i/${encodeURIComponent(slug)}/opengraph-image`] } : {}) },
  };
}
