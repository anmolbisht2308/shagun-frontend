import { ImageResponse } from "next/og";
import { couplePair, mainEvent, cityOf, THEME_BG } from "@/components/invite/copy";
import { getPublicWedding } from "../data";

export const alt = "Wedding invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Yatra One, trimmed to the letters we draw (Google Fonts serves a TTF to non-browser clients). Null if offline. */
async function display(text: string) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Yatra+One&text=${encodeURIComponent(text)}`, { signal: AbortSignal.timeout(3000) })).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url, { signal: AbortSignal.timeout(3000) })).arrayBuffer() : null;
  } catch {
    return null;
  }
}

const MARIGOLDS = ["#f7961c", "#ffc21f", "#f7961c", "#e2413a", "#f7961c", "#ffc21f"];

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { wedding } = await getPublicWedding(slug);
  const theme = THEME_BG[wedding?.theme ?? "genda"] ?? THEME_BG.genda;
  const [a, b] = wedding ? couplePair(wedding) : [];
  const names = wedding ? `${a?.name || "Bride"} & ${b?.name || "Groom"}` : "A wedding invitation";
  const main = wedding ? mainEvent(wedding.events ?? []) : undefined;
  const date = main ? new Date(main.startsAt).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
  const city = cityOf(main);
  const line = [date, city].filter(Boolean).join(" · ");
  const font = await display(`${names}${line}WEDDING INVITATION${wedding?.hashtag ?? ""}`);
  const ff = font ? "Yatra One" : "serif";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: theme.bg, color: theme.ink, position: "relative", fontFamily: ff }}>
        {/* marigold garland along the top */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, background: "linear-gradient(90deg,#9a6a1c,#f6d77e,#9a6a1c)", display: "flex" }} />
        <div style={{ position: "absolute", top: 16, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 6px" }}>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ width: 36, height: 36, borderRadius: 18, background: `radial-gradient(circle at 40% 35%, #ffe08a, ${MARIGOLDS[i % MARIGOLDS.length]} 60%, #b8500c)`, marginTop: Math.round(Math.sin((i / 29) * Math.PI * 4) ** 2 * 26), display: "flex" }} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 96, left: 48, right: 48, bottom: 40, border: `3px solid ${theme.gold}`, borderRadius: "220px 220px 18px 18px", display: "flex" }} />
        <div style={{ position: "absolute", top: 108, left: 60, right: 60, bottom: 52, border: `1px solid ${theme.gold}`, borderRadius: "208px 208px 12px 12px", display: "flex", opacity: 0.6 }} />
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, color: theme.gold, marginTop: 70 }}>WEDDING INVITATION</div>
        <div style={{ display: "flex", color: theme.accent, fontSize: names.length > 22 ? 92 : 120, lineHeight: 1.1, marginTop: 18, textAlign: "center", padding: "0 100px" }}>{names}</div>
        {line && <div style={{ display: "flex", fontSize: 40, color: theme.ink2, marginTop: 20 }}>{line}</div>}
        {wedding?.hashtag && <div style={{ display: "flex", fontSize: 30, color: theme.gold, marginTop: 22 }}>{wedding.hashtag}</div>}
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Yatra One", data: font, style: "normal", weight: 400 }] : undefined }
  );
}
