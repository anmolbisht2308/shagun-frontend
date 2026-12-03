import type { ReactNode } from "react";

/** Section opener in the printed-card voice: a short gold rule, an English eyebrow with its Hindi word, a display heading. */
export function SectionHead({ eyebrow, hindi, title, children, id, align = "left" }: { eyebrow: string; hindi?: string; title: ReactNode; children?: ReactNode; id?: string; align?: "left" | "center" }) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`flex items-center gap-3 ${center ? "justify-center" : ""}`}>
        <span aria-hidden className="h-px w-8 bg-gold" />
        <span className="eyebrow text-gold-ink">{eyebrow}</span>
        {hindi && (
          <span lang="hi" className="font-serif text-sm text-gold-ink">
            {hindi}
          </span>
        )}
      </p>
      <h2 id={id} className="mt-3 font-display text-[1.85rem] leading-[1.15] text-ink sm:text-[2.4rem]">
        {title}
      </h2>
      {children && <div className="mt-4 text-base leading-relaxed text-ink-2 sm:text-[1.05rem]">{children}</div>}
    </div>
  );
}

/** A marigold-and-rule divider, as between sections of a wedding card. */
export function CardRule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-line-strong" />
      <svg viewBox="0 0 32 32" width="18" height="18">
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cx="16" cy="8" rx="3.6" ry="6" fill={i % 2 ? "#f29f05" : "#f7b733"} transform={`rotate(${i * 36} 16 16)`} />
        ))}
        <circle cx="16" cy="16" r="5" fill="#e8860a" />
      </svg>
      <span className="h-px flex-1 bg-line-strong" />
    </div>
  );
}

/** WhatsApp's double tick (read), drawn rather than an emoji. */
export function Ticks({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 11" width="16" height="10" aria-hidden className={className}>
      <path d="M1 6l3 3 6-7M7 9l1 0 6-7" fill="none" stroke="#34b7f1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
