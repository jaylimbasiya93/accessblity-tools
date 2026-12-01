export function AdSlot({
  placement,
  variant = "horizontal",
}: {
  placement: string;
  variant?: "horizontal" | "sidebar";
}) {
  // CLS-safe reserved container placed strictly outside interactive tool workspaces
  const sizeClass =
    variant === "sidebar"
      ? "min-h-[250px] w-full"
      : "min-h-[100px] w-full";

  return (
    <aside
      aria-label={`Advertisement slot (${placement})`}
      className={`no-print flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-center text-xs text-[var(--text-muted)] ${sizeClass}`}
      data-ad-placement={placement}
    >
      <div>
        <span className="block font-medium uppercase tracking-wider text-[10px] opacity-75">
          Sponsored Space
        </span>
        <span className="mt-0.5 block text-[11px] opacity-70">
          Reserved non-intrusive ad slot ({placement}) — zero layout shift
        </span>
      </div>
    </aside>
  );
}
