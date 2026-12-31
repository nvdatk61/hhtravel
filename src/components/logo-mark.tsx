/**
 * HH Travel mark: two H letters joined under one roof ("a place to stay") inside a gold ring.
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
      <g
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth={4.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(13.4 14) scale(.58)"
      >
        <path d="M10 56V30M10 42h14M24 56V22L32 12l8 10v34M40 42h14M54 56V30" />
        <path d="M4 30 32 6l28 24" />
      </g>
    </svg>
  );
}
