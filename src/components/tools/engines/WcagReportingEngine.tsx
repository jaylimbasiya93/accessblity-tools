"use client";

import { useMemo, useState } from "react";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { WCAG_CRITERIA } from "@/data/wcag-criteria";
import type { ChecklistItemState, ChecklistStatus, WcagLevel, WcagPrinciple } from "@/types/wcag";
import type { IssueSeverity, TrackedIssue } from "@/types/analysis";
import { readLocalJson, writeLocalJson } from "@/lib/storage/local-store";
import { exportZipBundle, triggerFileDownload } from "@/lib/reports/report-exporter";
import { CopyButton } from "@/components/common/CopyButton";

function WcagChecklistPanel({ tool }: { tool: ToolDefinition }) {
  const storageKey = `wcag_checklist_${tool.mode}`;
  const [items, setItems] = useState<Record<string, ChecklistItemState>>(() =>
    readLocalJson<Record<string, ChecklistItemState>>(storageKey, {})
  );
  const [principleFilter, setPrincipleFilter] = useState<"All" | WcagPrinciple>("All");
  const [levelFilter, setLevelFilter] = useState<"All" | WcagLevel>(
    tool.mode === "aaa" ? "AAA" : "All"
  );
  const [onlyNew22, setOnlyNew22] = useState(false);

  const visibleCriteria = useMemo(() => {
    return WCAG_CRITERIA.filter((c) => {
      if (tool.mode === "aa" && c.level === "AAA") return false;
      if (tool.mode === "aaa" && c.level !== "AAA") return false;
      if (principleFilter !== "All" && c.principle !== principleFilter) return false;
      if (levelFilter !== "All" && c.level !== levelFilter) return false;
      if (onlyNew22 && c.since !== "2.2") return false;
      return true;
    });
  }, [tool.mode, principleFilter, levelFilter, onlyNew22]);

  const setCriterionState = (id: string, status: ChecklistStatus, notes?: string) => {
    const existing = items[id] ?? { status: "untested", notes: "", updatedAt: "" };
    const next = {
      ...items,
      [id]: {
        status,
        notes: notes !== undefined ? notes : existing.notes,
        updatedAt: new Date().toISOString(),
      },
    };
    setItems(next);
    writeLocalJson(storageKey, next);
  };

  const counts = visibleCriteria.reduce(
    (acc, c) => {
      const st = items[c.id]?.status ?? "untested";
      acc[st] += 1;
      return acc;
    },
    { pass: 0, fail: 0, na: 0, untested: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[var(--success)]">Pass: {counts.pass}</span>
            <span className="rounded-full bg-[var(--danger-soft)] px-3 py-1 text-[var(--danger)]">Fail: {counts.fail}</span>
            <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-[var(--text-secondary)]">N/A: {counts.na}</span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--text-muted)]">Untested: {counts.untested}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  `${tool.slug}.json`,
                  JSON.stringify({ exportedAt: new Date().toISOString(), criteria: visibleCriteria.map((c) => ({ ...c, evaluation: items[c.id] ?? { status: "untested", notes: "" } })) }, null, 2),
                  "application/json"
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => {
                setItems({});
                writeLocalJson(storageKey, {});
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text-muted)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by WCAG principle"
            value={principleFilter}
            onChange={(e) => setPrincipleFilter(e.target.value as "All" | WcagPrinciple)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
          >
            <option value="All">All Principles (POUR)</option>
            <option value="Perceivable">Perceivable</option>
            <option value="Operable">Operable</option>
            <option value="Understandable">Understandable</option>
            <option value="Robust">Robust</option>
          </select>
          {tool.mode === "all" && (
            <select
              aria-label="Filter by conformance level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as "All" | WcagLevel)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
            >
              <option value="All">All Levels (A, AA, AAA)</option>
              <option value="A">Level A</option>
              <option value="AA">Level AA</option>
              <option value="AAA">Level AAA</option>
            </select>
          )}
          <label className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs">
            <input type="checkbox" checked={onlyNew22} onChange={(e) => setOnlyNew22(e.target.checked)} className="accent-[var(--accent)]" />
            <span>New in WCAG 2.2 only</span>
          </label>
        </div>
      </div>

      <div className="space-y-3">
        {visibleCriteria.map((c) => {
          const state = items[c.id] ?? { status: "untested", notes: "", updatedAt: "" };
          return (
            <article key={c.id} className="surface-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent)]">
                      {c.number}
                    </span>
                    <h3 className="text-sm font-semibold text-[var(--text)]">{c.title}</h3>
                    <span className="rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-bold">
                      Level {c.level}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">Since {c.since}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">{c.summary}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    <strong>How to test:</strong> {c.howToTest}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1" role="group" aria-label={`Status for ${c.number} ${c.title}`}>
                  {(["pass", "fail", "na", "untested"] as ChecklistStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setCriterionState(c.id, st)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase ${
                        state.status === st
                          ? st === "pass"
                            ? "bg-[var(--success)] text-white"
                            : st === "fail"
                            ? "bg-[var(--danger)] text-white"
                            : "bg-[var(--accent)] text-white"
                          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={state.notes}
                onChange={(e) => setCriterionState(c.id, state.status, e.target.value)}
                placeholder="Add evidence notes, affected component, or screen reader observation..."
                aria-label={`Evidence notes for ${c.number}`}
                className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text)]"
              />
            </article>
          );
        })}
      </div>
    </div>
  );
}

function WcagExplorerPanel() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<"All" | WcagLevel>("All");
  const [since, setSince] = useState<"All" | "2.0" | "2.1" | "2.2">("All");

  const filtered = WCAG_CRITERIA.filter((c) => {
    if (level !== "All" && c.level !== level) return false;
    if (since !== "All" && c.since !== since) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.number.includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.principle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search criteria (e.g., 2.5.8, focus, contrast)..."
          aria-label="Search WCAG success criteria"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm sm:col-span-1"
        />
        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => setLevel(e.target.value as "All" | WcagLevel)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="All">All Levels</option>
          <option value="A">Level A</option>
          <option value="AA">Level AA</option>
          <option value="AAA">Level AAA</option>
        </select>
        <select
          aria-label="Filter by WCAG version"
          value={since}
          onChange={(e) => setSince(e.target.value as "All" | "2.0" | "2.1" | "2.2")}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="All">All Versions (2.0 – 2.2)</option>
          <option value="2.2">Added in WCAG 2.2</option>
          <option value="2.1">Added in WCAG 2.1</option>
          <option value="2.0">Added in WCAG 2.0</option>
        </select>
      </div>

      <p className="text-xs text-[var(--text-muted)]">Showing {filtered.length} criteria</p>

      <div className="space-y-3">
        {filtered.map((c) => (
          <article key={c.id} className="surface-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent)]">
                  {c.number}
                </span>
                <h3 className="text-base font-semibold text-[var(--text)]">{c.title}</h3>
              </div>
              <div className="flex gap-1.5 text-[11px] font-medium">
                <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5">{c.principle}</span>
                <span className="rounded-full bg-[var(--violet-soft)] px-2.5 py-0.5 text-[var(--violet)]">
                  Level {c.level}
                </span>
                <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5">
                  Auto coverage: {c.automatedCoverage}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{c.summary}</p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              <strong>Intent:</strong> {c.intent}
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              <strong>Testing approach:</strong> {c.howToTest}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

function IssueTrackerAndPrioritizerPanel({ tool }: { tool: ToolDefinition }) {
  const [issues, setIssues] = useState<TrackedIssue[]>(() =>
    readLocalJson<TrackedIssue[]>("tracked_issues", [
      {
        id: "t-1",
        title: "Icon close button lacks aria-label",
        pageOrComponent: "Checkout Modal",
        wcagCriterion: "4.1.2 Name, Role, Value",
        severity: "critical",
        impactScore: 5,
        frequencyScore: 4,
        effortScore: 1,
        status: "open",
        notes: "NVDA reads 'button' with no accessible name.",
        remediation: 'Add aria-label="Close modal" on <button>.',
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [title, setTitle] = useState("");
  const [comp, setComp] = useState("");
  const [wcag, setWcag] = useState("4.1.2");
  const [severity, setSeverity] = useState<IssueSeverity>("serious");
  const [impact, setImpact] = useState(4);
  const [freq, setFreq] = useState(3);
  const [effort, setEffort] = useState(2);

  const saveIssues = (next: TrackedIssue[]) => {
    setIssues(next);
    writeLocalJson("tracked_issues", next);
  };

  const addIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: TrackedIssue = {
      id: `t-${Date.now()}`,
      title: title.trim(),
      pageOrComponent: comp.trim() || "General",
      wcagCriterion: wcag.trim() || "WCAG 2.2",
      severity,
      impactScore: impact,
      frequencyScore: freq,
      effortScore: effort,
      status: "open",
      notes: "",
      remediation: "",
      createdAt: new Date().toISOString(),
    };
    saveIssues([item, ...issues]);
    setTitle("");
    setComp("");
  };

  const sorted = [...issues].sort((a, b) => {
    const scoreA = (a.impactScore * a.frequencyScore) / Math.max(1, a.effortScore);
    const scoreB = (b.impactScore * b.frequencyScore) / Math.max(1, b.effortScore);
    return scoreB - scoreA;
  });

  return (
    <div className="space-y-6">
      <form onSubmit={addIssue} className="surface-subtle grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Issue summary (e.g., Low contrast placeholder)"
          aria-label="Issue summary"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs sm:col-span-2"
        />
        <input
          type="text"
          value={comp}
          onChange={(e) => setComp(e.target.value)}
          placeholder="Page or component"
          aria-label="Page or component"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
        />
        <input
          type="text"
          value={wcag}
          onChange={(e) => setWcag(e.target.value)}
          placeholder="WCAG SC (e.g., 1.4.3)"
          aria-label="WCAG criterion"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
        />
        <select aria-label="Severity" value={severity} onChange={(e) => setSeverity(e.target.value as IssueSeverity)} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
          <option value="critical">Critical</option>
          <option value="serious">Serious</option>
          <option value="moderate">Moderate</option>
          <option value="minor">Minor</option>
        </select>
        <label className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs">
          <span>Impact (1-5)</span>
          <input type="number" min={1} max={5} value={impact} onChange={(e) => setImpact(Number(e.target.value))} className="w-12 text-right font-mono" />
        </label>
        <label className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs">
          <span>Freq (1-5)</span>
          <input type="number" min={1} max={5} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-12 text-right font-mono" />
        </label>
        <div className="flex items-center gap-2">
          <label className="flex flex-1 items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs">
            <span>Effort (1-5)</span>
            <input type="number" min={1} max={5} value={effort} onChange={(e) => setEffort(Number(e.target.value))} className="w-12 text-right font-mono" />
          </label>
          <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>
      </form>

      <div className="flex flex-wrap justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {sorted.length} tracked issue(s) sorted by Priority Score = (Impact × Freq) / Effort
        </span>
        <button
          type="button"
          onClick={() =>
            triggerFileDownload(
              `${tool.slug}.json`,
              JSON.stringify(sorted, null, 2),
              "application/json"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export JSON
        </button>
      </div>

      <div className="space-y-2.5">
        {sorted.map((item) => {
          const priority = ((item.impactScore * item.frequencyScore) / Math.max(1, item.effortScore)).toFixed(1);
          return (
            <div key={item.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono font-bold text-[var(--accent)]">
                    Priority {priority}
                  </span>
                  <span className="font-semibold text-[var(--text)]">{item.title}</span>
                  <span className="rounded border border-[var(--border)] px-2 py-0.5 capitalize">{item.severity}</span>
                </div>
                <p className="mt-1 text-[var(--text-muted)]">
                  {item.pageOrComponent} · WCAG {item.wcagCriterion}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Status for ${item.title}`}
                  value={item.status}
                  onChange={(e) =>
                    saveIssues(
                      issues.map((i) =>
                        i.id === item.id ? { ...i, status: e.target.value as TrackedIssue["status"] } : i
                      )
                    )
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1"
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => saveIssues(issues.filter((i) => i.id !== item.id))}
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatementAndTemplatePanel({ tool }: { tool: ToolDefinition }) {
  const [orgName, setOrgName] = useState("Acme Digital");
  const [siteUrl, setSiteUrl] = useState("https://example.com");
  const [standard, setStandard] = useState("WCAG 2.2 Level AA");
  const [contactEmail, setContactEmail] = useState("accessibility@example.com");
  const [limitations, setLimitations] = useState(
    "Legacy PDF brochures uploaded prior to 2025 are currently being converted to accessible HTML."
  );

  const output =
    tool.mode === "review-template"
      ? `# Website Accessibility Review: ${orgName}\n\n- **Target URL:** ${siteUrl}\n- **Target Standard:** ${standard}\n- **Review Date:** ${new Date().toISOString().slice(0, 10)}\n\n## Evaluation Methodology\n- Automated DOM & contrast checks\n- Manual keyboard-only navigation (Tab, Shift+Tab, Enter, Space, Escape)\n- 400% zoom reflow check (320px width)\n- Screen reader spot checks\n\n## Known Observations & Limitations\n${limitations}\n\n## Contact\n${contactEmail}`
      : `# Accessibility Statement for ${orgName}\n\n${orgName} is committed to ensuring digital accessibility for people with disabilities. We continually improve the user experience for everyone and apply relevant accessibility standards.\n\n## Conformance Status\nWe aim to conform to **${standard}** for ${siteUrl}. Automated tools assist our testing alongside manual keyboard and screen-reader evaluations.\n\n## Known Limitations\n${limitations}\n\n## Feedback\nWe welcome feedback on accessibility barriers. Please contact us at ${contactEmail}.`;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-[var(--text)]">
          Organization / Product Name
          <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Website URL
          <input type="url" value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Target Standard
          <input type="text" value={standard} onChange={(e) => setStandard(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Feedback Email
          <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)] sm:col-span-2">
          Known Limitations (Transparent Disclosure)
          <textarea rows={2} value={limitations} onChange={(e) => setLimitations(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm" />
        </label>
      </div>

      <div className="surface-card p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Generated Markdown</span>
          <div className="flex gap-2">
            <CopyButton value={output} label="Copy Markdown" />
            <button
              type="button"
              onClick={() => triggerFileDownload(`${tool.slug}.md`, output, "text/markdown")}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .md
            </button>
          </div>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text)]">{output}</pre>
      </div>
    </div>
  );
}

function ScorecardPanel() {
  const pillars = [
    "Color Contrast & Use of Color",
    "Semantic HTML & Landmarks",
    "Keyboard Navigation & Focus Visibility",
    "Forms, Labels & Error Messages",
    "Images, Alt Text & SVG",
    "ARIA Roles & Live Regions",
    "Mobile Touch Targets & 320px Reflow",
    "Screen Reader Verification",
  ];
  const [scores, setScores] = useState<Record<string, "pass" | "partial" | "fail" | "untested">>(() =>
    readLocalJson("scorecard_pillars", {})
  );

  const tested = pillars.filter((p) => (scores[p] ?? "untested") !== "untested");
  const points = tested.reduce((sum, p) => {
    const val = scores[p];
    return sum + (val === "pass" ? 100 : val === "partial" ? 50 : 0);
  }, 0);
  const testedAverage = tested.length > 0 ? Math.round(points / tested.length) : 0;

  return (
    <div className="space-y-5">
      <div className="surface-subtle flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Tested Pillar Readiness ({tested.length}/{pillars.length} evaluated)
          </p>
          <p className="mt-1 text-3xl font-bold text-[var(--text)]">
            {tested.length > 0 ? `${testedAverage}%` : "Not yet evaluated"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Computed strictly from pillars you have marked tested. Does not certify legal compliance.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            triggerFileDownload(
              "accessibility-scorecard.json",
              JSON.stringify({ testedPillars: tested.length, testedAverage, scores }, null, 2),
              "application/json"
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export Scorecard
        </button>
      </div>

      <div className="space-y-2.5">
        {pillars.map((pillar) => {
          const val = scores[pillar] ?? "untested";
          return (
            <div key={pillar} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="text-sm font-medium text-[var(--text)]">{pillar}</span>
              <div className="flex gap-1.5">
                {(["pass", "partial", "fail", "untested"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      const next = { ...scores, [pillar]: opt };
                      setScores(next);
                      writeLocalJson("scorecard_pillars", next);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                      val === opt
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NotesAndPlannerPanel({ tool }: { tool: ToolDefinition }) {
  const storageKey = `notes_${tool.engine}_${tool.mode}`;
  const [entries, setEntries] = useState<{ id: string; tag: string; text: string; status: string }[]>(
    () => readLocalJson(storageKey, [])
  );
  const [tag, setTag] = useState(tool.engine === "testing-notes" ? "NVDA + Chrome" : "Wave 1 · Quick Win");
  const [text, setText] = useState("");

  const addEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const next = [{ id: `n-${Date.now()}`, tag, text: text.trim(), status: "active" }, ...entries];
    setEntries(next);
    writeLocalJson(storageKey, next);
    setText("");
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addEntry} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          aria-label="Tag or phase"
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs sm:w-48"
        />
        <input
          type="text"
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add observation, sprint task, or QA step..."
          aria-label="Entry text"
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white">
          Save Entry
        </button>
      </form>

      <div className="flex justify-between text-xs text-[var(--text-muted)]">
        <span>{entries.length} saved local item(s)</span>
        <button
          type="button"
          onClick={() => triggerFileDownload(`${tool.slug}.json`, JSON.stringify(entries, null, 2), "application/json")}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-medium text-[var(--text)]"
        >
          Export JSON
        </button>
      </div>

      <ul className="space-y-2">
        {entries.map((entry) => (
          <li key={entry.id} className="surface-card flex items-center justify-between gap-3 p-3.5 text-sm">
            <div>
              <span className="mr-2 rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                {entry.tag}
              </span>
              <span>{entry.text}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = entries.filter((x) => x.id !== entry.id);
                setEntries(next);
                writeLocalJson(storageKey, next);
              }}
              aria-label="Delete entry"
              className="text-[var(--text-muted)] hover:text-[var(--danger)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AuditBuilderAndExporterPanel({ tool }: { tool: ToolDefinition }) {
  const [projectTitle, setProjectTitle] = useState("Q4 Web Accessibility Audit");
  const [scope, setScope] = useState("Homepage, Pricing, Signup Form, Settings Modal");
  const [environments, setEnvironments] = useState("Chrome + NVDA, Safari + VoiceOver, Keyboard-only, 320px Reflow");
  const [execSummary, setExecSummary] = useState("Automated and manual checks identified key keyboard and contrast remediation opportunities.");

  const trackedIssues = readLocalJson<TrackedIssue[]>("tracked_issues", []);
  const checklistAll = readLocalJson<Record<string, ChecklistItemState>>("wcag_checklist_all", {});

  const handleZipExport = async () => {
    const bundleData = {
      projectTitle,
      scope,
      environments,
      execSummary,
      exportedAt: new Date().toISOString(),
      trackedIssues,
      checklistAll,
    };
    const htmlSummary = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${projectTitle}</title></head><body style="font-family:system-ui;max-width:860px;margin:32px auto;padding:0 16px;"><h1>${projectTitle}</h1><p><strong>Scope:</strong> ${scope}</p><p><strong>Environments:</strong> ${environments}</p><p>${execSummary}</p><h2>Tracked Issues (${trackedIssues.length})</h2><ul>${trackedIssues.map((i) => `<li><strong>[${i.severity}]</strong> ${i.title} (${i.pageOrComponent} - WCAG ${i.wcagCriterion})</li>`).join("")}</ul></body></html>`;
    await exportZipBundle("accessmate-audit-bundle.zip", [
      { filename: "audit-report.html", content: htmlSummary },
      { filename: "audit-data.json", content: JSON.stringify(bundleData, null, 2) },
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-[var(--text)]">
          Audit Report Title
          <input type="text" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Tested Pages / Scope
          <input type="text" value={scope} onChange={(e) => setScope(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)] sm:col-span-2">
          Browsers, Assistive Tech &amp; Viewports
          <input type="text" value={environments} onChange={(e) => setEnvironments(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-medium text-[var(--text)] sm:col-span-2">
          Executive Summary
          <textarea rows={3} value={execSummary} onChange={(e) => setExecSummary(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm" />
        </label>
      </div>

      <div className="surface-subtle flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="text-xs text-[var(--text-secondary)]">
          <p className="font-semibold text-[var(--text)]">Local Audit Data Ready to Export</p>
          <p className="mt-1">
            {trackedIssues.length} issue(s) from Issue Tracker · {Object.keys(checklistAll).length} saved WCAG checklist entries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleZipExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download ZIP Bundle (JSZip)
          </button>
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                `${tool.slug}.json`,
                JSON.stringify({ projectTitle, scope, environments, execSummary, trackedIssues, checklistAll }, null, 2),
                "application/json"
              )
            }
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium"
          >
            Export JSON
          </button>
        </div>
      </div>
    </div>
  );
}

export function WcagReportingEngine({ tool }: { tool: ToolDefinition }) {
  switch (tool.engine) {
    case "wcag-checklist":
      return <WcagChecklistPanel tool={tool} />;
    case "wcag-explorer":
      return <WcagExplorerPanel />;
    case "issue-tracker":
    case "issue-prioritizer":
      return <IssueTrackerAndPrioritizerPanel tool={tool} />;
    case "statement-generator":
      return <StatementAndTemplatePanel tool={tool} />;
    case "scorecard":
      return <ScorecardPanel />;
    case "remediation-planner":
    case "testing-notes":
      return <NotesAndPlannerPanel tool={tool} />;
    default:
      return <AuditBuilderAndExporterPanel tool={tool} />;
  }
}
