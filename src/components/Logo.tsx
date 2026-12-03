/** Shagun mark: a marigold with a kumkum centre, as on the toran over every Indian wedding door. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="16" cy="7.2" rx="3.4" ry="5.6" fill={i % 2 ? "#f29f05" : "#f7b733"} transform={`rotate(${i * 30} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="6.2" fill="#e8860a" />
      <circle cx="16" cy="16" r="3.2" fill="#b0175f" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-[1.35rem] leading-none text-ink ${className}`}>
      <Mark />
      Shagun
    </span>
  );
}
