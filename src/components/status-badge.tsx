/** Status pill: the active state is solid teal with white text so it stands out; inactive stays muted. */
export function StatusBadge({
  active,
  activeLabel = "Đang hoạt động",
  inactiveLabel,
  size = "sm",
}: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel: string;
  size?: "sm" | "md";
}) {
  const sizing = size === "md" ? "gap-2 px-3 py-1.5 text-sm" : "gap-1.5 px-2.5 py-1 text-xs";
  const tone = active
    ? "bg-primary font-semibold text-primary-foreground shadow-sm"
    : "border border-border/70 bg-muted/10 font-medium text-muted-foreground";
  return (
    <span className={`inline-flex w-fit shrink-0 items-center rounded-full ${sizing} ${tone}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${active ? "bg-emerald-300" : "bg-muted-foreground/60"}`} />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
