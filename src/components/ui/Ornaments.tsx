/* Wedding-card ornaments, ported from the family's own animated invitation (wedding-invite/art.js):
   marigolds, the mango-leaf toran, diya, lotus, kalash and the Ganesh line drawing. These belong to the
   invitation itself (gold foil and flowers are what an Indian card is made of); the host app stays plain.
   Movement is CSS (.sway / .flicker / .twinkle in globals.css) and stops under reduced motion. */
import type { ReactNode, SVGProps } from "react";

/** Shared gradients. Render once per page (InviteDefs) before any ornament. */
export function OrnamentDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <linearGradient id="sg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#94641a" />
          <stop offset=".3" stopColor="#e3b85a" />
          <stop offset=".5" stopColor="#fff0b5" />
          <stop offset=".7" stopColor="#d09a35" />
          <stop offset="1" stopColor="#8a5a17" />
        </linearGradient>
        <linearGradient id="sg-goldH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9a6a1c" />
          <stop offset=".5" stopColor="#f6d77e" />
          <stop offset="1" stopColor="#9a6a1c" />
        </linearGradient>
        <radialGradient id="sg-mgO" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffd66e" />
          <stop offset=".55" stopColor="#f7961c" />
          <stop offset="1" stopColor="#c8540a" />
        </radialGradient>
        <radialGradient id="sg-mgY" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#fff3a6" />
          <stop offset=".55" stopColor="#ffc21f" />
          <stop offset="1" stopColor="#d98a06" />
        </radialGradient>
        <radialGradient id="sg-mgR" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ff9f8a" />
          <stop offset=".55" stopColor="#e2413a" />
          <stop offset="1" stopColor="#9c1d1f" />
        </radialGradient>
        <radialGradient id="sg-flame" cx=".5" cy=".75" r=".75">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset=".35" stopColor="#ffe066" />
          <stop offset=".75" stopColor="#ff8c1a" />
          <stop offset="1" stopColor="#e2470f" />
        </radialGradient>
        <radialGradient id="sg-glow">
          <stop offset="0" stopColor="#fff2b0" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffcf5a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sg-clay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9733a" />
          <stop offset="1" stopColor="#8e3614" />
        </linearGradient>
        <linearGradient id="sg-copper" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a3313" />
          <stop offset=".35" stopColor="#d27a3b" />
          <stop offset=".55" stopColor="#f6c08a" />
          <stop offset="1" stopColor="#8f4019" />
        </linearGradient>
        <linearGradient id="sg-lotus" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#d84a84" />
          <stop offset=".6" stopColor="#f29bbb" />
          <stop offset="1" stopColor="#fde3ec" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const f1 = (n: number) => Math.round(n * 10) / 10;
function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Grad = "mgO" | "mgY" | "mgR";

function Leaf({ x, y, len, ang, fill }: { x: number; y: number; len: number; ang: number; fill: string }) {
  const w = len * 0.32;
  return (
    <g transform={`translate(${f1(x)},${f1(y)}) rotate(${f1(ang)})`}>
      <path d={`M0,0 Q${f1(len * 0.45)},${f1(-w)} ${f1(len)},0 Q${f1(len * 0.45)},${f1(w)} 0,0Z`} fill={fill} />
      <path d={`M2,0 L${f1(len * 0.9)},0`} stroke="#2c4d22" strokeOpacity=".35" strokeWidth="1.4" />
    </g>
  );
}

export function Marigold({ x, y, r, grad = "mgO" }: { x: number; y: number; r: number; grad?: Grad }) {
  return (
    <g transform={`translate(${f1(x)},${f1(y)})`}>
      <circle r={f1(r)} fill={`url(#sg-${grad})`} />
      <circle r={f1(r * 0.78)} fill="none" stroke="#b2490a" strokeOpacity=".45" strokeWidth="2" strokeDasharray="3 4" />
      <circle r={f1(r * 0.45)} fill="none" stroke="#b2490a" strokeOpacity=".35" strokeWidth="1.6" strokeDasharray="2 3" />
    </g>
  );
}

function MarigoldString({ x, y0, n, r, seed, i }: { x: number; y0: number; n: number; r: number; seed: number; i: number }) {
  const R = rng(seed);
  const yb = y0 + r + n * r * 1.9;
  return (
    <g className="sway" style={{ transformOrigin: `${x}px ${y0}px`, ["--sway-d" as string]: `${(4 + R() * 2).toFixed(2)}s`, ["--sway-delay" as string]: `${-i * 0.7}s` }}>
      <line x1={x} y1={y0} x2={x} y2={y0 + n * r * 1.9} stroke="#7a5a2a" strokeWidth="2" />
      {Array.from({ length: n }, (_, k) => (
        <Marigold key={k} x={x + (R() - 0.5) * 2} y={y0 + r + k * r * 1.9} r={r * (0.92 + R() * 0.12)} grad={k % 3 === 2 ? "mgY" : "mgO"} />
      ))}
      <Leaf x={x} y={yb - r * 0.6} len={r * 1.6} ang={70} fill="#4f7d36" />
      <Leaf x={x} y={yb - r * 0.6} len={r * 1.6} ang={110} fill="#3f6b2c" />
    </g>
  );
}

function Swag({ x1, x2, y, sag, r, seed, grad }: { x1: number; x2: number; y: number; sag: number; r: number; seed: number; grad?: Grad }) {
  const R = rng(seed);
  const cx = (x1 + x2) / 2;
  const cy = y + sag * 2;
  const n = Math.max(3, Math.round(Math.hypot(x2 - x1, sag * 1.4) / (r * 1.75)));
  return (
    <g>
      {Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const px = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2;
        const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * y;
        return <Marigold key={i} x={px} y={py} r={r * (0.92 + R() * 0.14)} grad={grad ?? (i % 4 === 3 ? "mgY" : "mgO")} />;
      })}
    </g>
  );
}

/** The toran across the top of the card: a mango-leaf bandhanwar, a gold rail and marigold swags with hanging strings. */
export function Toran({ seed = 3, grad, className, ...props }: { seed?: number; grad?: Grad } & SVGProps<SVGSVGElement>) {
  const xs = [-40, 200, 440, 640, 880, 1120];
  const y = 40;
  return (
    <svg viewBox="0 0 1080 200" preserveAspectRatio="xMidYMin slice" aria-hidden className={className} {...props}>
      {Array.from({ length: 30 }, (_, i) => {
        const x = -10 + i * 38;
        return <Leaf key={i} x={x} y={y - 26} len={46} ang={98} fill={i % 2 ? "#4d7c33" : "#5f8f3c"} />;
      })}
      <rect x="0" y={y - 34} width="1080" height="12" fill="url(#sg-goldH)" />
      {xs.slice(0, -1).map((x, i) => (
        <Swag key={x} x1={x} x2={xs[i + 1]} y={y} sag={46} r={15} seed={seed + i} grad={grad} />
      ))}
      {xs.slice(1, -1).map((x, i) => (
        <MarigoldString key={x} x={x} y0={y} n={4} r={13} seed={seed * 7 + i} i={i} />
      ))}
    </svg>
  );
}

export function Diya({ className, phase = 0, ...props }: { phase?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-80 -130 160 160" aria-hidden className={className} {...props}>
      <circle cx="0" cy="-48" r="70" fill="url(#sg-glow)" className="twinkle" style={{ animationDelay: `${-phase}s` }} />
      <path d="M-46,-8 Q-40,22 0,24 Q40,22 46,-8 Z" fill="url(#sg-clay)" />
      <path d="M-46,-8 Q0,6 46,-8 Q0,-18 -46,-8Z" fill="#f0a35a" />
      <path d="M30,-10 Q46,-14 54,-20 Q48,-8 38,-6Z" fill="url(#sg-clay)" />
      <g className="flicker" style={{ transformOrigin: "40px -14px", animationDelay: `${-phase * 0.37}s` }}>
        <path d="M40,-14 C30,-22 30,-44 40,-66 C50,-44 50,-22 40,-14Z" fill="url(#sg-flame)" />
        <path d="M40,-18 C36,-24 36,-34 40,-42 C44,-34 44,-24 40,-18Z" fill="#fffbe8" />
      </g>
    </svg>
  );
}

export function Lotus({ className, ...props }: SVGProps<SVGSVGElement>) {
  const layer = (n: number, len: number, spread: number, op: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = -spread / 2 + (spread * i) / (n - 1);
      return (
        <path
          key={`${len}-${i}`}
          transform={`rotate(${f1(a)})`}
          d={`M0,0 C${-len * 0.24},${-len * 0.35} ${-len * 0.15},${-len * 0.8} 0,${-len} C${len * 0.15},${-len * 0.8} ${len * 0.24},${-len * 0.35} 0,0Z`}
          fill="url(#sg-lotus)"
          stroke="#c23a73"
          strokeWidth="1.5"
          strokeOpacity={op}
        />
      );
    });
  return (
    <svg viewBox="-110 -110 220 120" aria-hidden className={className} {...props}>
      {layer(7, 80, 150, 0.5)}
      {layer(5, 95, 90, 0.6)}
      {layer(3, 100, 36, 0.7)}
      <ellipse cx="0" cy="-8" rx="22" ry="8" fill="#f2c94c" />
    </svg>
  );
}

/** Line-drawn Ganesh, as at the top of a traditional card. */
export function Ganesh({ color = "currentColor", className, ...props }: { color?: string } & SVGProps<SVGSVGElement>) {
  const sw = 5;
  return (
    <svg viewBox="0 0 200 204" aria-hidden className={className} {...props}>
      <g fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="100" cy="104" r="96" strokeWidth={sw * 0.5} strokeDasharray="1 10" />
        <path d="M72,62 L76,40 L88,47 L100,20 L112,47 L124,40 L128,62" />
        <circle cx="100" cy="13" r="4" fill={color} />
        <path d="M70,64 Q100,54 130,64" />
        <path d="M74,70 C38,56 16,84 24,112 C30,138 58,146 76,128" />
        <path d="M126,70 C162,56 184,84 176,112 C170,138 142,146 124,128" />
        <path d="M80,68 C78,94 84,114 94,126" />
        <path d="M120,68 C122,94 116,114 106,126" />
        <path d="M84,94 q6,-6 12,0" />
        <path d="M104,94 q6,-6 12,0" />
        <path d="M100,70 L100,82" />
        <circle cx="100" cy="87" r="2.5" fill={color} />
        <path d="M100,104 C98,132 96,150 106,166 C116,180 136,172 131,159 C127,150 116,153 118,161" strokeWidth={sw * 1.3} />
        <path d="M112,124 q12,4 12,18" />
        <path d="M60,196 C60,164 80,150 100,150 C120,150 140,164 140,196" />
      </g>
    </svg>
  );
}

export function Kalash({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-100 -200 200 205" aria-hidden className={className} {...props}>
      {[-60, -30, 0, 30, 60].map((a) => (
        <Leaf key={a} x={0} y={-118} len={70} ang={-90 + a} fill={a % 60 ? "#3f6b2c" : "#5a8a3a"} />
      ))}
      <ellipse cx="0" cy="-150" rx="34" ry="44" fill="#8a5a2a" />
      <path d="M-30,-160 q30,-20 60,0 M-28,-140 q28,-18 56,0" stroke="#5a3415" strokeWidth="3" fill="none" />
      <path d="M-26,-112 L26,-112 L30,-96 L-30,-96Z" fill="url(#sg-copper)" />
      <path d="M-30,-96 C-90,-80 -92,0 -50,0 L50,0 C92,0 90,-80 30,-96Z" fill="url(#sg-copper)" />
      <path d="M-72,-58 Q0,-38 72,-58" stroke="#c51d2a" strokeWidth="7" fill="none" />
      <circle cx="0" cy="-30" r="9" fill="#c51d2a" />
    </svg>
  );
}

/** A small round medallion for an event: a marigold ring around the event's own motif. */
export function EventMark({ kind, size = 64, children }: { kind: string; size?: number; children?: ReactNode }) {
  const motif =
    kind === "ganesh" || kind === "puja" ? (
      <Ganesh className="h-[62%] w-[62%] text-[#b0175f]" />
    ) : kind === "wedding" || kind === "pheras" || kind === "tilak" || kind === "roka" ? (
      <Kalash className="h-[64%] w-[64%]" />
    ) : kind === "dinner" || kind === "reception" || kind === "cocktail" ? (
      <Diya className="h-[70%] w-[70%]" />
    ) : (
      <Lotus className="h-[58%] w-[58%]" />
    );
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: "var(--inv-medallion, #fff7e8)", boxShadow: "inset 0 0 0 2px var(--inv-gold, #c9a227)" }}>
      {children ?? motif}
    </span>
  );
}
