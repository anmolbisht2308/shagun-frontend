import { ImageResponse } from "next/og";

export const alt = "Shagun: wedding invitations on WhatsApp, with RSVPs per function, headcounts and guest care";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const petals = Array.from({ length: 12 }, (_, i) => i);

function Marigold({ s, x, y }: { s: number; x: number; y: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" style={{ position: "absolute", left: x, top: y }}>
      {petals.map((i) => (
        <ellipse key={i} cx="16" cy="7.2" rx="3.4" ry="5.6" fill={i % 2 ? "#f29f05" : "#f7b733"} transform={`rotate(${i * 30} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="6.2" fill="#e8860a" />
      <circle cx="16" cy="16" r="3.2" fill="#b0175f" />
    </svg>
  );
}

/** The shared card for links to Shagun's own pages: paper, a marigold garland, and the promise in one line. */
export default function Image() {
  const garland = Array.from({ length: 26 }, (_, i) => i);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#fbf7f0", position: "relative", fontFamily: "serif" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "linear-gradient(90deg, #9a6a1c, #f6d77e, #9a6a1c)" }} />
        {garland.map((i) => (
          <Marigold key={i} s={46} x={-10 + i * 47} y={10 + Math.round(Math.sin((i / 25) * Math.PI * 4) * 6 + 6)} />
        ))}
        <div style={{ position: "absolute", left: 40, right: 40, top: 96, bottom: 40, border: "2px solid #d9c9b0", borderRadius: 18, display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "136px 96px 0", color: "#1f1a17" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width={64} height={64} viewBox="0 0 32 32">
              {petals.map((i) => (
                <ellipse key={i} cx="16" cy="7.2" rx="3.4" ry="5.6" fill={i % 2 ? "#f29f05" : "#f7b733"} transform={`rotate(${i * 30} 16 16)`} />
              ))}
              <circle cx="16" cy="16" r="6.2" fill="#e8860a" />
              <circle cx="16" cy="16" r="3.2" fill="#b0175f" />
            </svg>
            <span style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>Shagun</span>
          </div>
          <div style={{ marginTop: 30, display: "flex", flexDirection: "column", fontSize: 54, lineHeight: 1.12, fontWeight: 700, letterSpacing: -1.2 }}>
            <span>Send the card on WhatsApp.</span>
            <span>Know who&rsquo;s coming to every function.</span>
          </div>
          <div style={{ marginTop: 22, fontSize: 27, lineHeight: 1.35, color: "#514841", maxWidth: 980 }}>Wedding invitations in English or Hindi, RSVPs per function, headcounts for the caterer, pickups and rooms.</div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#b0175f", fontWeight: 700 }}>
            <span>Free for up to 100 families</span>
          </div>
        </div>
      </div>
    ),
    size
  );
}
