"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { CopyButton } from "@/components/common/CopyButton";
import { triggerFileDownload } from "@/lib/reports/report-exporter";

export function ComponentGeneratorEngine({ tool }: { tool: ToolDefinition }) {
  const [label, setLabel] = useState("Save changes");
  const [targetId, setTargetId] = useState("main-content");
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [accordionOpen, setAccordionOpen] = useState<number | null>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [toggled, setToggled] = useState(false);
  const [formEmail, setFormEmail] = useState("");
  const [formError, setFormError] = useState("");

  let codeSnippet = "";
  let keyboardNotes: string[] = [];

  switch (tool.mode) {
    case "skip-link":
      codeSnippet = `<style>
.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 100;
  background: #1d4ed8;
  color: #ffffff;
  padding: 0.75rem 1.25rem;
  font-weight: 600;
}
.skip-link:focus { left: 0; }
</style>

<a href="#${targetId}" class="skip-link">${label || "Skip to main content"}</a>
<main id="${targetId}" tabindex="-1">...</main>`;
      keyboardNotes = ["Tab from top of page reveals link", "Enter jumps focus directly to #main-content"];
      break;
    case "button":
      codeSnippet = `<!-- Standard Action Button -->
<button type="button" class="btn-primary">${label}</button>

<!-- Toggle Button with aria-pressed -->
<button type="button" aria-pressed="${toggled}" onclick="this.setAttribute('aria-pressed', this.getAttribute('aria-pressed') !== 'true')">
  Mute notifications
</button>

<!-- Icon-Only Button -->
<button type="button" aria-label="Close panel">
  <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">...</svg>
</button>`;
      keyboardNotes = ["Tab focuses button", "Enter or Space activates button"];
      break;
    case "form":
      codeSnippet = `<form novalidate>
  <label for="work-email">Work email (required)</label>
  <input id="work-email" type="email" autocomplete="email" required aria-describedby="email-hint email-error" />
  <p id="email-hint">We never share your email with third parties.</p>
  <p id="email-error" role="alert"></p>
  <button type="submit">Create account</button>
</form>`;
      keyboardNotes = ["Clicking <label> focuses input", "aria-describedby reads hint and error state"];
      break;
    case "modal":
      codeSnippet = `<button type="button" id="open-dlg">${label || "Open settings dialog"}</button>

<dialog id="settings-dlg" aria-labelledby="dlg-title">
  <h2 id="dlg-title">Notification Preferences</h2>
  <p>Choose which updates you want to receive.</p>
  <button type="button" id="close-dlg">Close</button>
</dialog>

<script>
const dlg = document.getElementById("settings-dlg");
document.getElementById("open-dlg").addEventListener("click", () => dlg.showModal());
document.getElementById("close-dlg").addEventListener("click", () => dlg.close());
</script>`;
      keyboardNotes = ["showModal() traps Tab inside dialog", "Escape closes dialog and restores focus to trigger"];
      break;
    case "dropdown":
      codeSnippet = `<div class="menu-wrap">
  <button type="button" id="menu-btn" aria-expanded="false" aria-controls="menu-list">
    ${label || "Account options"}
  </button>
  <ul id="menu-list" hidden>
    <li><a href="/profile">Profile</a></li>
    <li><a href="/billing">Billing</a></li>
    <li><a href="/security">Security</a></li>
  </ul>
</div>`;
      keyboardNotes = ["Enter/Space toggles aria-expanded", "Escape closes menu and returns focus to button"];
      break;
    case "accordion":
      codeSnippet = `<section aria-label="Frequently asked questions">
  <h3>
    <button type="button" aria-expanded="true" aria-controls="acc-1">Is processing browser-local?</button>
  </h3>
  <div id="acc-1">Yes, files stay in your browser memory.</div>
  <h3>
    <button type="button" aria-expanded="false" aria-controls="acc-2">Which standard is used?</button>
  </h3>
  <div id="acc-2" hidden>WCAG 2.2 Level A, AA, and AAA criteria.</div>
</section>`;
      keyboardNotes = ["Tab moves between header buttons", "Enter or Space expands/collapses panel"];
      break;
    case "tabs":
      codeSnippet = `<div class="tabs">
  <div role="tablist" aria-label="Documentation sections">
    <button role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1" tabindex="0">Overview</button>
    <button role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1">Code</button>
    <button role="tab" id="tab-3" aria-selected="false" aria-controls="panel-3" tabindex="-1">WCAG</button>
  </div>
  <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabindex="0">Overview content...</div>
  <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" tabindex="0" hidden>Code content...</div>
  <div role="tabpanel" id="panel-3" aria-labelledby="tab-3" tabindex="0" hidden>WCAG notes...</div>
</div>`;
      keyboardNotes = ["Tab enters active tab, then moves to tabpanel", "ArrowLeft / ArrowRight switch tabs via roving tabindex"];
      break;
    case "tooltip":
      codeSnippet = `<div class="tooltip-wrap">
  <button type="button" aria-describedby="help-tip">API Key Info</button>
  <div id="help-tip" role="tooltip" hidden>
    Keys are stored in browser localStorage only.
  </div>
</div>`;
      keyboardNotes = ["Focus or hover reveals tooltip", "Escape dismisses tooltip cleanly (WCAG 1.4.13)"];
      break;
    case "navigation":
      codeSnippet = `<header>
  <nav aria-label="Primary">
    <ul>
      <li><a href="/" aria-current="page">Home</a></li>
      <li><a href="/tools">Tools</a></li>
      <li><a href="/guides">Guides</a></li>
    </ul>
  </nav>
</header>`;
      keyboardNotes = ["aria-current='page' identifies active route", "Landmark nav allows quick screen reader jump"];
      break;
    case "table":
      codeSnippet = `<div role="region" aria-labelledby="tbl-cap" tabindex="0" style="overflow-x:auto;">
  <table>
    <caption id="tbl-cap">${label || "WCAG Contrast Thresholds"}</caption>
    <thead>
      <tr>
        <th scope="col">Content Type</th>
        <th scope="col">Level AA</th>
        <th scope="col">Level AAA</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Normal Text</th>
        <td>4.5:1</td>
        <td>7.0:1</td>
      </tr>
      <tr>
        <th scope="row">Large Text</th>
        <td>3.0:1</td>
        <td>4.5:1</td>
      </tr>
    </tbody>
  </table>
</div>`;
      keyboardNotes = ["tabindex='0' on scroll wrapper lets keyboard users scroll wide tables", "th scope='col|row' associates data cells"];
      break;
    default:
      codeSnippet = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${label || "Accessible Page Title"}</title>
</head>
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <header>
    <nav aria-label="Primary"><a href="/">Home</a></nav>
  </header>
  <main id="main-content" tabindex="-1">
    <h1>${label || "Main Page Heading"}</h1>
    <p>Semantic HTML content goes here.</p>
  </main>
  <footer>
    <p>&copy; 2026 Accessible Site</p>
  </footer>
</body>
</html>`;
      keyboardNotes = ["Contains single <h1>, <main>, <nav>, <header>, and <footer>", "Includes <html lang='en'> and skip link"];
      break;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="gen-label" className="block text-xs font-medium text-[var(--text)]">
            Customize Primary Label / Title
          </label>
          <input
            id="gen-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </div>
        {tool.mode === "skip-link" && (
          <div>
            <label htmlFor="gen-target" className="block text-xs font-medium text-[var(--text)]">
              Target Landmark ID
            </label>
            <input
              id="gen-target"
              type="text"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value.replace(/^#/, ""))}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)]"
            />
          </div>
        )}
      </div>

      {/* Live Interactive Component Preview */}
      <div className="surface-subtle p-6">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Interactive Keyboard-Operable Preview
        </p>

        {tool.mode === "button" && (
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white">
              {label}
            </button>
            <button
              type="button"
              aria-pressed={toggled}
              onClick={() => setToggled((p) => !p)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                toggled
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              Mute notifications ({toggled ? "On" : "Off"})
            </button>
          </div>
        )}

        {tool.mode === "tabs" && (
          <div>
            <div
              role="tablist"
              aria-label="Sample tabs"
              className="flex gap-1 border-b border-[var(--border)]"
            >
              {["Overview", "Code", "WCAG"].map((tabName, idx) => (
                <button
                  key={tabName}
                  type="button"
                  role="tab"
                  aria-selected={activeTabIdx === idx}
                  tabIndex={activeTabIdx === idx ? 0 : -1}
                  onClick={() => setActiveTabIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") setActiveTabIdx((idx + 1) % 3);
                    if (e.key === "ArrowLeft") setActiveTabIdx((idx + 2) % 3);
                  }}
                  className={`rounded-t-lg px-4 py-2 text-sm font-medium ${
                    activeTabIdx === idx
                      ? "border border-b-0 border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {tabName}
                </button>
              ))}
            </div>
            <div role="tabpanel" tabIndex={0} className="rounded-b-lg border border-t-0 border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text-secondary)]">
              {activeTabIdx === 0 && "Overview panel: Use ArrowLeft / ArrowRight to switch tabs."}
              {activeTabIdx === 1 && "Code panel: Roving tabindex keeps Tab order clean."}
              {activeTabIdx === 2 && "WCAG panel: Satisfies 2.1.1 Keyboard and 4.1.2 Name, Role, Value."}
            </div>
          </div>
        )}

        {tool.mode === "accordion" && (
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            {[
              ["Is processing browser-local?", "Yes, files stay in browser memory."],
              ["Which standard is referenced?", "WCAG 2.2 Level A, AA, and AAA."],
            ].map(([q, a], idx) => (
              <div key={q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={accordionOpen === idx}
                    onClick={() => setAccordionOpen(accordionOpen === idx ? null : idx)}
                    className="flex w-full justify-between px-4 py-3 text-left text-sm font-medium text-[var(--text)]"
                  >
                    <span>{q}</span>
                    <span>{accordionOpen === idx ? "−" : "+"}</span>
                  </button>
                </h3>
                {accordionOpen === idx && (
                  <p className="px-4 pb-3 text-xs text-[var(--text-secondary)]">{a}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {tool.mode === "modal" && (
          <div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              {label || "Open Modal Preview"}
            </button>
            {modalOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="preview-dlg-title"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setModalOpen(false);
                }}
                className="mt-4 rounded-xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5 shadow-lg"
              >
                <h3 id="preview-dlg-title" className="text-base font-semibold text-[var(--text)]">
                  Notification Preferences
                </h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Press Escape or activate Close to dismiss.
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setModalOpen(false)}
                  className="mt-4 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
                >
                  Close Dialog
                </button>
              </div>
            )}
          </div>
        )}

        {tool.mode === "dropdown" && (
          <div className="relative inline-block" onKeyDown={(e) => e.key === "Escape" && setDropdownOpen(false)}>
            <button
              type="button"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((p) => !p)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)]"
            >
              {label || "Options"} ▾
            </button>
            {dropdownOpen && (
              <ul className="mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-md">
                {["Profile", "Billing", "Security"].map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen(false)}
                      className="block w-full rounded-lg px-3 py-1.5 text-left text-sm hover:bg-[var(--bg-subtle)]"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tool.mode === "tooltip" && (
          <div
            className="relative inline-block"
            onKeyDown={(e) => e.key === "Escape" && setTooltipOpen(false)}
            onMouseEnter={() => setTooltipOpen(true)}
            onMouseLeave={() => setTooltipOpen(false)}
          >
            <button
              type="button"
              aria-describedby="live-tip"
              onFocus={() => setTooltipOpen(true)}
              onBlur={() => setTooltipOpen(false)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium"
            >
              Hover or Focus for Tooltip
            </button>
            {tooltipOpen && (
              <div
                id="help-tip"
                role="tooltip"
                className="mt-2 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-md"
              >
                Dismissible with Escape and hoverable (WCAG 1.4.13).
              </div>
            )}
          </div>
        )}

        {tool.mode === "form" && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!formEmail.includes("@")) {
                setFormError("Enter a valid email like name@company.com.");
              } else {
                setFormError("");
              }
            }}
            className="max-w-md space-y-2"
          >
            <label htmlFor="preview-email" className="block text-sm font-medium text-[var(--text)]">
              Work email (required)
            </label>
            <input
              id="preview-email"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              aria-invalid={Boolean(formError)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
            {formError && (
              <p role="alert" className="text-xs font-medium text-[var(--danger)]">
                {formError}
              </p>
            )}
            <button type="submit" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white">
              Test Validation
            </button>
          </form>
        )}

        {(tool.mode === "skip-link" || tool.mode === "navigation" || tool.mode === "table" || tool.mode === "semantic-page") && (
          <p className="text-sm text-[var(--text-secondary)]">
            Live markup template ready below—copy or download the accessible HTML snippet for your project.
          </p>
        )}
      </div>

      <div className="surface-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Keyboard Requirements
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
          {keyboardNotes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      <div className="surface-card p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Generated HTML / ARIA Snippet
          </span>
          <div className="flex gap-2">
            <CopyButton value={codeSnippet} label="Copy Code" />
            <button
              type="button"
              onClick={() => triggerFileDownload(`${tool.slug}.html`, codeSnippet, "text/html")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .html
            </button>
          </div>
        </div>
        <pre className="overflow-x-auto rounded-lg bg-[var(--bg-subtle)] p-3.5 text-xs text-[var(--text)]">
          <code>{codeSnippet}</code>
        </pre>
      </div>
    </div>
  );
}
