"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, RotateCcw, Sparkles, Upload } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import {
  analyzeHtmlDocument,
  type HtmlAnalysisFocus,
} from "@/lib/html-analysis/dom-analyzer";
import type { AccessibilityIssue } from "@/types/analysis";
import { ScoreGauge } from "@/components/accessibility/ScoreGauge";
import { IssueList } from "@/components/accessibility/IssueList";
import { CopyButton } from "@/components/common/CopyButton";
import {
  htmlInputSchema,
  MAX_HTML_FILE_BYTES,
  sanitizeHtmlForPreview,
  validateFileUpload,
} from "@/lib/validation/file-validation";

function getSampleHtml(mode: string): string {
  switch (mode) {
    case "headings":
      return `<main>
  <h2>Welcome to AccessMate</h2>
  <h4>Skipped H3 Heading</h4>
  <h3>Nested Subsection</h3>
  <h2></h2>
</main>`;
    case "links":
    case "empty-links":
      return `<nav aria-label="Primary">
  <a href="/docs">Documentation</a>
  <a href="/post">Read more</a>
  <a href="/profile"><svg width="16" height="16"></svg></a>
  <a href="#">Open settings</a>
</nav>`;
    case "buttons":
      return `<div>
  <button type="button">Save profile</button>
  <button type="button"></button>
  <div onclick="alert('hi')">Submit order</div>
</div>`;
    case "forms":
    case "labels":
    case "inputs":
      return `<form>
  <label for="full-name">Full name</label>
  <input id="full-name" type="text" autocomplete="name">
  <input type="email" placeholder="Work email">
  <label for="dup">Phone</label>
  <input id="dup" type="tel">
  <input id="dup" type="text" placeholder="Backup phone">
  <button type="submit">Continue</button>
</form>`;
    case "tables":
      return `<table>
  <tr>
    <td>Plan</td>
    <td>Monthly</td>
    <td>Annual</td>
  </tr>
  <tr>
    <td>Starter</td>
    <td>Free</td>
    <td>Free</td>
  </tr>
</table>`;
    case "iframes":
      return `<main>
  <h1>Embedded Resources</h1>
  <iframe src="https://example.com/embed"></iframe>
  <iframe src="https://example.com/map" title="Office location map"></iframe>
</main>`;
    case "aria-attributes":
    case "aria-roles":
    case "aria-labels":
      return `<div role="modal" aria-labeledby="missing-id" aria-expanded="false">
  <button type="button" aria-label="Close">Cancel</button>
  <span aria-invalid="true">Error state</span>
</div>`;
    case "tabindex":
    case "focus-order":
    case "nav-order":
      return `<header>
  <a href="#main">Skip to content</a>
  <button type="button" tabindex="2">Search</button>
  <a href="/pricing">Pricing</a>
  <button type="button">Sign in</button>
</header>`;
    default:
      return `<html>
<head><title>Sample Page</title></head>
<body>
  <header>
    <nav>
      <a href="/">Home</a>
      <a href="/search"><svg width="16" height="16"></svg></a>
    </nav>
  </header>
  <div class="content">
    <h2>Dashboard Overview</h2>
    <h4>Recent Activity</h4>
    <img src="chart.png">
    <form>
      <input type="email" placeholder="Email address">
      <button type="submit">Subscribe</button>
    </form>
  </div>
</body>
</html>`;
  }
}

function AriaLivePlayground() {
  const [politeness, setPoliteness] = useState<"polite" | "assertive">("polite");
  const [roleType, setRoleType] = useState<"status" | "alert" | "log">("status");
  const [atomic, setAtomic] = useState(true);
  const [message, setMessage] = useState("Saved 3 changes to local audit project.");
  const [announcedText, setAnnouncedText] = useState("");
  const [history, setHistory] = useState<{ time: string; mode: string; text: string }[]>([]);

  const trigger = () => {
    setAnnouncedText("");
    setTimeout(() => {
      setAnnouncedText(message);
      setHistory((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          mode: `role="${roleType}" aria-live="${politeness}"`,
          text: message,
        },
        ...prev.slice(0, 7),
      ]);
    }, 60);
  };

  const snippet = `<div role="${roleType}" aria-live="${politeness}" aria-atomic="${atomic}">\n  ${message}\n</div>`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="live-role" className="block text-xs font-medium text-[var(--text)]">
            ARIA Role
          </label>
          <select
            id="live-role"
            value={roleType}
            onChange={(e) => setRoleType(e.target.value as "status" | "alert" | "log")}
            className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          >
            <option value="status">role=&quot;status&quot;</option>
            <option value="alert">role=&quot;alert&quot;</option>
            <option value="log">role=&quot;log&quot;</option>
          </select>
        </div>
        <div>
          <label htmlFor="live-politeness" className="block text-xs font-medium text-[var(--text)]">
            aria-live Politeness
          </label>
          <select
            id="live-politeness"
            value={politeness}
            onChange={(e) => setPoliteness(e.target.value as "polite" | "assertive")}
            className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          >
            <option value="polite">polite (waits for pause)</option>
            <option value="assertive">assertive (interrupts speech)</option>
          </select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={atomic}
              onChange={(e) => setAtomic(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            <span>aria-atomic=&quot;true&quot;</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-label="Status message text"
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)]"
        />
        <button
          type="button"
          onClick={trigger}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          Trigger Announcement
        </button>
      </div>

      {/* Live mounted region */}
      <div className="surface-subtle p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Mounted Live Region Output
        </p>
        <div
          role={roleType}
          aria-live={politeness}
          aria-atomic={atomic}
          className="mt-2 min-h-[2.25rem] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)]"
        >
          {announcedText || "Click 'Trigger Announcement' to update this pre-mounted live region."}
        </div>
      </div>

      {history.length > 0 && (
        <div className="surface-card p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Announcement Event Log
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs">
            {history.map((h, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-[var(--border)] pb-1.5 last:border-none">
                <span className="font-medium text-[var(--text)]">{h.text}</span>
                <span className="font-mono text-[var(--text-muted)]">
                  {h.mode} · {h.time}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="surface-card p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--text-muted)]">HTML Pattern</span>
          <CopyButton value={snippet} label="Copy HTML" />
        </div>
        <pre className="overflow-x-auto text-xs text-[var(--text)]"><code>{snippet}</code></pre>
      </div>
    </div>
  );
}

export function HtmlAriaEngine({ tool }: { tool: ToolDefinition }) {
  const [rawHtml, setRawHtml] = useState(() => getSampleHtml(tool.mode));
  const [activeTab, setActiveTab] = useState<"issues" | "structure" | "preview">("issues");
  const [axeIssues, setAxeIssues] = useState<AccessibilityIssue[]>([]);
  const [axeLoading, setAxeLoading] = useState(false);
  const [axeRan, setAxeRan] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [beforePreview, setBeforePreview] = useState("");
  const [afterPreview, setAfterPreview] = useState("");
  const axeMountRef = useRef<HTMLDivElement>(null);

  const focusMode = (tool.mode || "all") as HtmlAnalysisFocus;

  const validation = useMemo(() => htmlInputSchema.safeParse(rawHtml), [rawHtml]);

  const analysis = useMemo(() => {
    if (!validation.success) return null;
    return analyzeHtmlDocument(rawHtml, tool.slug, tool.name, focusMode);
  }, [rawHtml, tool.slug, tool.name, focusMode, validation.success]);

  useEffect(() => {
    if (!analysis) return;
    sanitizeHtmlForPreview(rawHtml).then(setBeforePreview);
    sanitizeHtmlForPreview(analysis.suggestedImprovedHtml).then(setAfterPreview);
  }, [rawHtml, analysis]);

  const combinedSummary = useMemo(() => {
    if (!analysis) return null;
    if (!axeRan || axeIssues.length === 0) return analysis.summary;
    const existingRules = new Set(analysis.summary.issues.map((i) => i.ruleId));
    const merged = [
      ...analysis.summary.issues,
      ...axeIssues.filter((ai) => !existingRules.has(ai.ruleId.replace("axe:", ""))),
    ];
    const counts = { critical: 0, serious: 0, moderate: 0, minor: 0, info: 0 };
    merged.forEach((m) => {
      counts[m.severity] += 1;
    });
    return {
      ...analysis.summary,
      issueCount: merged.length,
      bySeverity: counts,
      issues: merged,
    };
  }, [analysis, axeIssues, axeRan]);

  if (tool.engine === "aria-live") {
    return <AriaLivePlayground />;
  }

  const handleHtmlUpload = async (file: File | undefined) => {
    if (!file) return;
    const check = validateFileUpload(file, [".html", ".htm", ".txt"], MAX_HTML_FILE_BYTES);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }
    setUploadError(null);
    const text = await file.text();
    setRawHtml(text);
    setAxeIssues([]);
    setAxeRan(false);
  };

  const runDeepAxeScan = async () => {
    if (!axeMountRef.current || !validation.success) return;
    setAxeLoading(true);
    try {
      const safe = await sanitizeHtmlForPreview(rawHtml);
      axeMountRef.current.innerHTML = safe;
      const axeModule = await import("axe-core");
      const axe = axeModule.default;
      const results = await axe.run(axeMountRef.current, {
        rules: {
          "color-contrast": { enabled: false }, // isolated snippet lacks page stylesheets
          region: { enabled: false },
        },
      });
      const mapped: AccessibilityIssue[] = results.violations.map((v, idx) => ({
        id: `axe-${idx + 1}`,
        ruleId: `axe:${v.id}`,
        title: `[axe-core] ${v.help}`,
        description: v.description,
        whyItMatters: `Detected across ${v.nodes.length} node(s) by axe-core rule "${v.id}".`,
        wcagCriteria: v.tags.filter((t) => t.startsWith("wcag")).slice(0, 3),
        severity:
          v.impact === "critical" || v.impact === "serious" || v.impact === "moderate" || v.impact === "minor"
            ? v.impact
            : "moderate",
        verification: "automated",
        elementSnippet: v.nodes[0]?.html,
        suggestedFix: v.nodes[0]?.failureSummary ?? "Inspect node markup and follow WAI-ARIA/HTML semantics.",
      }));
      setAxeIssues(mapped);
      setAxeRan(true);
    } catch {
      setUploadError("Unable to run axe-core scan on this snippet.");
    } finally {
      if (axeMountRef.current) axeMountRef.current.innerHTML = "";
      setAxeLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="html-workspace-input" className="text-sm font-semibold text-[var(--text)]">
            HTML Markup Input (Processed Locally)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Upload .html
              <input
                type="file"
                accept=".html,.htm,.txt"
                onChange={(e) => handleHtmlUpload(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={runDeepAxeScan}
              disabled={axeLoading || !validation.success}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {axeLoading ? "Running axe-core..." : "Deep Scan (axe-core)"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRawHtml(getSampleHtml(tool.mode));
                setAxeIssues([]);
                setAxeRan(false);
                setUploadError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <textarea
          id="html-workspace-input"
          rows={9}
          value={rawHtml}
          onChange={(e) => {
            setRawHtml(e.target.value);
            setAxeRan(false);
          }}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text)]"
          placeholder="Paste HTML markup here..."
        />

        {uploadError && (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">{uploadError}</p>
        )}
        {!validation.success && (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">
            {validation.error.errors[0]?.message}
          </p>
        )}
      </div>

      {/* Off-screen sandboxed mount for on-demand axe-core execution */}
      <div ref={axeMountRef} className="sr-only" aria-hidden="true" />

      {analysis && combinedSummary && (
        <>
          <ScoreGauge summary={combinedSummary} />

          <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-3" role="tablist" aria-label="Workspace views">
            {(
              [
                ["issues", `Issues & Fixes (${combinedSummary.issueCount})`],
                ["structure", "Structure, Outline & AccNames"],
                ["preview", "Before & After Preview"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  activeTab === id
                    ? "bg-[var(--accent)] text-white"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "issues" && <IssueList summary={combinedSummary} />}

          {activeTab === "structure" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="surface-card p-5">
                <h3 className="text-sm font-semibold text-[var(--text)]">Heading Outline (H1–H6)</h3>
                {analysis.headings.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--text-muted)]">No headings found in snippet.</p>
                ) : (
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {analysis.headings.map((h, i) => (
                      <li
                        key={i}
                        style={{ paddingLeft: `${(h.level - 1) * 14}px` }}
                        className="flex items-center gap-2"
                      >
                        <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono font-bold text-[var(--accent)]">
                          H{h.level}
                        </span>
                        <span className={h.empty ? "text-[var(--danger)]" : "text-[var(--text)]"}>
                          {h.text}
                        </span>
                        {h.skippedFrom && (
                          <span className="rounded bg-[var(--warning-soft)] px-1.5 py-0.5 text-[10px] text-[var(--warning)]">
                            Skipped from H{h.skippedFrom}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="surface-card p-5">
                <h3 className="text-sm font-semibold text-[var(--text)]">Landmarks &amp; Focus Order</h3>
                <div className="mt-3 space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-[var(--text-muted)]">Landmarks ({analysis.landmarks.length})</p>
                    {analysis.landmarks.length === 0 ? (
                      <p className="mt-1 text-[var(--text-muted)]">No semantic landmarks detected.</p>
                    ) : (
                      <ul className="mt-1 space-y-1">
                        {analysis.landmarks.map((l, i) => (
                          <li key={i} className="font-mono text-[var(--text-secondary)]">
                            &lt;{l.tag}&gt; role=&quot;{l.role}&quot; {l.label ? `(${l.label})` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <p className="font-semibold text-[var(--text-muted)]">
                      Sequential Tab Stops ({analysis.focusOrder.length})
                    </p>
                    <ol className="mt-1 space-y-1">
                      {analysis.focusOrder.slice(0, 15).map((f) => (
                        <li key={f.order} className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">
                            {f.order}
                          </span>
                          <span className="font-mono text-[var(--text-secondary)]">&lt;{f.tag}&gt;</span>
                          <span className="truncate text-[var(--text)]">{f.accessibleName}</span>
                          {f.positiveTabindex && (
                            <span className="rounded bg-[var(--danger-soft)] px-1.5 py-0.5 text-[10px] text-[var(--danger)]">
                              tabindex={f.tabindex}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>

              <div className="surface-card p-5 lg:col-span-2">
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Computed Accessible Names (AccName 1.2)
                </h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-[var(--bg-subtle)]">
                      <tr>
                        <th className="border-b border-[var(--border)] p-2.5">Tag / Role</th>
                        <th className="border-b border-[var(--border)] p-2.5">Accessible Name</th>
                        <th className="border-b border-[var(--border)] p-2.5">Winning Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.accNames.slice(0, 20).map((item, i) => (
                        <tr key={i} className="border-b border-[var(--border)] last:border-none">
                          <td className="p-2.5 font-mono">
                            &lt;{item.tag}&gt; ({item.role})
                          </td>
                          <td className="p-2.5 font-medium">
                            {item.accessibleName || (
                              <span className="text-[var(--danger)]">(Missing accessible name)</span>
                            )}
                          </td>
                          <td className="p-2.5 text-[var(--text-muted)]">{item.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "preview" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="surface-card p-4">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Original (Sanitized Safe Preview)
                </h3>
                <div
                  className="rounded-xl border border-[var(--border)] bg-white p-4 text-sm text-slate-900"
                  dangerouslySetInnerHTML={{ __html: beforePreview }}
                />
              </div>
              <div className="surface-card p-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--success)]">
                    Auto-Assisted Remediation Preview
                  </h3>
                  <CopyButton value={analysis.suggestedImprovedHtml} label="Copy Improved HTML" />
                </div>
                <div
                  className="rounded-xl border border-[var(--border)] bg-white p-4 text-sm text-slate-900"
                  dangerouslySetInnerHTML={{ __html: afterPreview }}
                />
                <pre className="mt-3 max-h-56 overflow-auto rounded-lg bg-[var(--bg-subtle)] p-3 text-[11px] text-[var(--text)]">
                  <code>{analysis.suggestedImprovedHtml}</code>
                </pre>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
