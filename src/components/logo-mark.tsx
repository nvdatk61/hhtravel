/**
 * HH Travel mark: a stylized HH ligature (shared middle stem, stepped crossbars, small serifs) inside a gold ring.
 * `tone="light"` is the bright gold for dark backgrounds, `tone="deep"` a darker gold for ivory ones.
 * `id` must be unique on the page (it names the SVG gradient).
 */
export function LogoMark({
  id,
  tone = "light",
  size = 40,
  className,
}: {
  id: string;
  tone?: "light" | "deep";
  size?: number;
  className?: string;
}) {
  const stops =
    tone === "light"
      ? ["#f6e3a6", "#d4af37", "#b38b2a", "#f0d98f"]
      : ["#c9a13f", "#9c7a22", "#7a5c14", "#b8912f"];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset=".4" stopColor={stops[1]} />
          <stop offset=".65" stopColor={stops[2]} />
          <stop offset="1" stopColor={stops[3]} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="none" stroke={`url(#${id})`} strokeWidth={2.5} />
      {/* HH ligature: the two letters share the middle stem; crossbars step down like a stair. */}
      <path
        d="M20 19v26M32 19v26M44 19v26M20 30h12M32 34h12M16.5 19h7M28.5 19h7M40.5 19h7M16.5 45h7M28.5 45h7M40.5 45h7"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}
