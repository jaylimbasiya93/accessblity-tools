import type { AnalysisSummary } from "@/types/analysis";

export function ScoreGauge({ summary }: { summary: AnalysisSummary }) {
  const { totalChecks, passedChecks, issueCount, bySeverity } = summary;
  const passRate = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 100;

  return (
    <div className="surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Automated Check Summary
          </p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-3xl font-bold tracking-tight text-[var(--text)]">
              {passedChecks}/{totalChecks}
            </span>
            <span className="text-sm text-[var(--text-muted)]">
              checks without detected issues ({passRate}%)
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-1 text-[var(--danger)]">
            Critical: {bySeverity.critical}
          </span>
          <span className="rounded-full bg-[var(--warning-soft)] px-2.5 py-1 text-[var(--warning)]">
            Serious: {bySeverity.serious}
          </span>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[var(--accent)]">
            Moderate: {bySeverity.moderate}
          </span>
          <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-1 text-[var(--text-secondary)]">
            Minor/Info: {bySeverity.minor + bySeverity.info}
          </span>
        </div>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]" aria-hidden="true">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${passRate}%`,
            backgroundColor:
              issueCount === 0
                ? "var(--success)"
                : bySeverity.critical > 0
                ? "var(--danger)"
                : "var(--accent)",
          }}
        />
      </div>

      <p className="mt-3 text-xs text-[var(--text-muted)]">{summary.automatedNote}</p>
    </div>
  );
}
