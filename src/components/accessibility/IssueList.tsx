"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Download, Info, ShieldAlert } from "lucide-react";
import type { AnalysisSummary, IssueSeverity } from "@/types/analysis";
import {
  exportIssuesAsCsv,
  exportSummaryAsHtmlReport,
  triggerFileDownload,
} from "@/lib/reports/report-exporter";
import { CopyButton } from "@/components/common/CopyButton";

const SEVERITY_BADGE: Record<IssueSeverity, string> = {
  critical: "bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/20",
  serious: "bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/20",
  moderate: "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/20",
  minor: "bg-[var(--bg-muted)] text-[var(--text-secondary)] border-[var(--border)]",
  info: "bg-[var(--violet-soft)] text-[var(--violet)] border-[var(--violet)]/20",
};

export function IssueList({ summary }: { summary: AnalysisSummary }) {
  const [filter, setFilter] = useState<"all" | IssueSeverity>("all");

  const filtered =
    filter === "all"
      ? summary.issues
      : summary.issues.filter((issue) => issue.severity === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter findings by severity">
          {(["all", "critical", "serious", "moderate", "minor", "info"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFilter(level)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === level
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {level}
              {level !== "all" ? ` (${summary.bySeverity[level]})` : ` (${summary.issues.length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                `${summary.toolSlug}-report.json`,
                JSON.stringify(summary, null, 2),
                "application/json"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </button>
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                `${summary.toolSlug}-issues.csv`,
                exportIssuesAsCsv(summary.issues),
                "text/csv"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            CSV
          </button>
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                `${summary.toolSlug}-report.html`,
                exportSummaryAsHtmlReport(summary),
                "text/html"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            HTML Report
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
          >
            Print
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-subtle flex items-start gap-3 p-5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]" aria-hidden="true" />
          <div>
            <p className="font-medium text-[var(--text)]">
              {summary.issues.length === 0
                ? "No automated structural issues detected in this snippet."
                : "No issues match the selected severity filter."}
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Automated DOM inspection does not guarantee WCAG conformance. Always perform keyboard
              navigation, color contrast, and screen-reader verification.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((issue) => (
            <article key={issue.id} className="surface-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  {issue.severity === "critical" || issue.severity === "serious" ? (
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" aria-hidden="true" />
                  ) : issue.severity === "info" ? (
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--violet)]" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
                  )}
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">{issue.title}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{issue.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${SEVERITY_BADGE[issue.severity]}`}
                  >
                    {issue.severity}
                  </span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                    {issue.verification === "automated"
                      ? "Automated"
                      : issue.verification === "assisted"
                      ? "Needs Human Review"
                      : "Manual Check"}
                  </span>
                </div>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Why It Matters
                  </dt>
                  <dd className="mt-1 text-[var(--text-secondary)]">{issue.whyItMatters}</dd>
                </div>
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Suggested Fix
                  </dt>
                  <dd className="mt-1 text-[var(--text-secondary)]">{issue.suggestedFix}</dd>
                </div>
              </dl>

              {issue.wcagCriteria.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-[var(--text-muted)]">WCAG:</span>
                  {issue.wcagCriteria.map((sc) => (
                    <span
                      key={sc}
                      className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]"
                    >
                      {sc}
                    </span>
                  ))}
                </div>
              )}

              {issue.humanReviewNote && (
                <p className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--violet-soft)]/50 px-3 py-2 text-xs text-[var(--text-secondary)]">
                  <strong>Human review required:</strong> {issue.humanReviewNote}
                </p>
              )}

              {issue.elementSnippet && (
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      Inspected Markup
                    </span>
                    <CopyButton value={issue.elementSnippet} label="Copy snippet" />
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text)]">
                    <code>{issue.elementSnippet}</code>
                  </pre>
                </div>
              )}

              {issue.beforeCode && issue.afterCode && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <span className="mb-1 block text-xs font-medium text-[var(--danger)]">
                      Before
                    </span>
                    <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--danger-soft)]/40 p-2.5 text-xs">
                      <code>{issue.beforeCode}</code>
                    </pre>
                  </div>
                  <div>
                    <span className="mb-1 block text-xs font-medium text-[var(--success)]">
                      After (Recommended)
                    </span>
                    <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--success-soft)]/40 p-2.5 text-xs">
                      <code>{issue.afterCode}</code>
                    </pre>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
