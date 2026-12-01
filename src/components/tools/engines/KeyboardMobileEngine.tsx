"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { sanitizeHtmlForPreview } from "@/lib/validation/file-validation";
import { CopyButton } from "@/components/common/CopyButton";
import { evaluateContrast } from "@/lib/contrast/wcag-contrast";
import { readLocalJson, writeLocalJson } from "@/lib/storage/local-store";
import { triggerFileDownload } from "@/lib/reports/report-exporter";

const DEFAULT_STAGE_HTML = `<nav aria-label="Sample bar">
  <a href="#stage-main">Skip to main content</a>
  <a href="#products">Products</a>
  <button type="button">Open Menu</button>
</nav>
<section id="stage-main" tabindex="-1">
  <label for="stage-email">Email</label>
  <input id="stage-email" type="email" placeholder="name@example.com">
  <button type="submit">Save</button>
</section>`;

const CHECKLIST_BANK: Record<string, { id: string; text: string; wcag: string }[]> = {
  "keyboard-apg": [
    { id: "k1", text: "All buttons activate with both Enter and Spacebar.", wcag: "2.1.1" },
    { id: "k2", text: "All links activate with Enter and never require mouse hover.", wcag: "2.1.1" },
    { id: "k3", text: "Tab and Shift+Tab follow logical visual reading order.", wcag: "2.4.3" },
    { id: "k4", text: "Menus, dropdowns, and dialogs close cleanly on Escape.", wcag: "2.1.2" },
    { id: "k5", text: "Tabs/radiogroups support ArrowLeft/ArrowRight navigation.", wcag: "2.1.1" },
    { id: "k6", text: "Visible focus indicator appears on every interactive control.", wcag: "2.4.7" },
  ],
  "interactive-elements": [
    { id: "i1", text: "Every interactive control has an accessible name matching visible text.", wcag: "2.5.3 / 4.1.2" },
    { id: "i2", text: "Toggle states expose aria-pressed or aria-expanded updates.", wcag: "4.1.2" },
    { id: "i3", text: "Disabled controls are communicated clearly without blocking focus when tooltip is needed.", wcag: "4.1.2" },
    { id: "i4", text: "Target hit areas meet >=24x24px (AA) or 44x44px (AAA).", wcag: "2.5.8" },
  ],
  mobile: [
    { id: "m1", text: "Viewport meta allows pinch-to-zoom (no user-scalable=no).", wcag: "1.4.4" },
    { id: "m2", text: "Touch targets meet 24x24px minimum (AA) / 44x44px recommended.", wcag: "2.5.8 / 2.5.5" },
    { id: "m3", text: "Content reflows at 320px CSS width without horizontal scrolling.", wcag: "1.4.10" },
    { id: "m4", text: "Both portrait and landscape orientations operate fully.", wcag: "1.3.4" },
    { id: "m5", text: "Swipe carousels and drag lists have single-tap button alternatives.", wcag: "2.5.1 / 2.5.7" },
    { id: "m6", text: "Mobile inputs use semantic type/inputmode and autocomplete.", wcag: "1.3.5" },
  ],
  "mobile-nav": [
    { id: "mn1", text: "Hamburger trigger is a native <button> with accessible name & aria-expanded.", wcag: "4.1.2" },
    { id: "mn2", text: "Opening mobile drawer moves focus inside and Escape closes it.", wcag: "2.1.2 / 2.4.3" },
    { id: "mn3", text: "Bottom tab bar links/buttons maintain >= 44x44px tap areas.", wcag: "2.5.5 / 2.5.8" },
    { id: "mn4", text: "Active navigation item sets aria-current='page' plus non-color indicator.", wcag: "1.4.1 / 4.1.2" },
  ],
  "remediation-qa": [
    { id: "rq1", text: "Verified fix via DOM inspection and automated lint.", wcag: "4.1.2" },
    { id: "rq2", text: "Verified Tab, Shift+Tab, Enter, Space, and Escape behavior.", wcag: "2.1.1 / 2.1.2" },
    { id: "rq3", text: "Verified contrast ratios >= 4.5:1 text / 3:1 UI across hover/focus.", wcag: "1.4.3 / 1.4.11" },
    { id: "rq4", text: "Verified at 200% text scaling and 320px reflow width.", wcag: "1.4.4 / 1.4.10" },
    { id: "rq5", text: "Spot-checked spoken output in NVDA or VoiceOver.", wcag: "4.1.2 / 4.1.3" },
  ],
  regression: [
    { id: "rg1", text: "Skip-to-main-content link appears on first Tab and moves focus.", wcag: "2.4.1" },
    { id: "rg2", text: "Focus outlines remain clearly visible across all buttons and links.", wcag: "2.4.7" },
    { id: "rg3", text: "Primary H1-H6 outline remains sequential with zero empty headings.", wcag: "1.3.1" },
    { id: "rg4", text: "New modals/drawers restore focus to trigger on close.", wcag: "2.4.3" },
    { id: "rg5", text: "Form errors identify invalid fields in text and announce cleanly.", wcag: "3.3.1 / 4.1.3" },
  ],
};

export function KeyboardMobileEngine({ tool }: { tool: ToolDefinition }) {
  const [stageHtml, setStageHtml] = useState(DEFAULT_STAGE_HTML);
  const [sanitizedStage, setSanitizedStage] = useState("");
  const [keyLog, setKeyLog] = useState<string[]>([]);
  const [focusEvents, setFocusEvents] = useState<string[]>([]);
  const [manualResult, setManualResult] = useState<"untested" | "pass" | "fail">("untested");
  const [manualNotes, setManualNotes] = useState("");
  const [lastKeyEvent, setLastKeyEvent] = useState<{
    key: string;
    code: string;
    ctrl: boolean;
    alt: boolean;
    shift: boolean;
    meta: boolean;
  } | null>(null);
  const [shortcutInput, setShortcutInput] = useState("k");
  const [ringColor, setRingColor] = useState("#2563EB");
  const [ringWidth, setRingWidth] = useState(2);
  const [ringOffset, setRingOffset] = useState(2);
  const [targetW, setTargetW] = useState(32);
  const [targetH, setTargetH] = useState(32);
  const [targetGap, setTargetGap] = useState(8);
  const [viewportWidth, setViewportWidth] = useState(tool.mode === "reflow" ? 320 : 375);
  const [landscape, setLandscape] = useState(false);
  const [scalePct, setScalePct] = useState(100);
  const [overflowPx, setOverflowPx] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  const [listItems, setListItems] = useState(["Header contrast issue", "Missing alt text", "Keyboard trap in modal"]);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [trapSafeMode, setTrapSafeMode] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);

  const checklistKey = `checklist_${tool.mode}`;
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() =>
    readLocalJson<Record<string, boolean>>(checklistKey, {})
  );

  useEffect(() => {
    sanitizeHtmlForPreview(stageHtml).then(setSanitizedStage);
  }, [stageHtml]);

  useEffect(() => {
    if (viewportRef.current) {
      setOverflowPx(Math.max(0, viewportRef.current.scrollWidth - viewportRef.current.clientWidth));
    }
  }, [viewportWidth, landscape, scalePct, sanitizedStage]);

  if (tool.engine === "keyboard-tester") {
    if (tool.mode === "focus-management") {
      return (
        <div className="space-y-6">
          <div className="surface-card p-5">
            <h3 ref={headingRef} tabIndex={-1} className="text-base font-semibold text-[var(--text)] focus:outline-none">
              Focus Recovery List Demo ({listItems.length} items)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Delete an item using Enter/Space on its Delete button—focus moves safely to the next
              item (or heading if empty) instead of jumping to document body.
            </p>
            <ul className="mt-4 space-y-2">
              {listItems.map((item, idx) => (
                <li key={item} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-sm">
                  <span>{item}</span>
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => {
                      const next = listItems.filter((_, i) => i !== idx);
                      setListItems(next);
                      setFocusEvents((prev) => [`Deleted "${item}" -> recovered focus safely`, ...prev.slice(0, 7)]);
                      setTimeout(() => {
                        if (next.length === 0) headingRef.current?.focus();
                        else itemRefs.current[Math.min(idx, next.length - 1)]?.focus();
                      }, 10);
                    }}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--danger)]"
                  >
                    Delete {item}
                  </button>
                </li>
              ))}
            </ul>
            {listItems.length === 0 && (
              <button
                type="button"
                onClick={() => setListItems(["Header contrast issue", "Missing alt text", "Keyboard trap in modal"])}
                className="mt-3 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Restore Sample Items
              </button>
            )}
          </div>
          {focusEvents.length > 0 && (
            <div className="surface-subtle p-4 text-xs">
              <strong>Focus Transition Log:</strong>
              <ul className="mt-1 space-y-1 font-mono text-[var(--text-muted)]">
                {focusEvents.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="kb-stage-html" className="block text-sm font-medium text-[var(--text)]">
            Sanitized HTML Snippet to Keyboard-Test
          </label>
          <textarea
            id="kb-stage-html"
            rows={5}
            value={stageHtml}
            onChange={(e) => setStageHtml(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
          />
        </div>

        <div
          className="surface-card p-6"
          onKeyDown={(e) => {
            setKeyLog((prev) => [`Key: ${e.key} (on <${(e.target as HTMLElement).tagName.toLowerCase()}>)`, ...prev.slice(0, 9)]);
          }}
          onFocus={(e) => {
            const el = e.target as HTMLElement;
            const label = el.getAttribute("aria-label") || el.textContent?.trim() || el.tagName;
            setFocusEvents((prev) => [`Focused <${el.tagName.toLowerCase()}> "${label.slice(0, 40)}"`, ...prev.slice(0, 9)]);
          }}
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Interactive Test Stage — Click inside and press Tab, Shift+Tab, Enter, Space, or Escape
          </p>
          <div
            className="rounded-xl border border-[var(--border)] bg-white p-4 text-sm text-slate-900 [&_a]:mr-3 [&_a]:text-blue-600 [&_a]:underline [&_button]:mr-2 [&_button]:rounded [&_button]:border [&_button]:border-slate-300 [&_button]:px-3 [&_button]:py-1 [&_input]:rounded [&_input]:border [&_input]:border-slate-300 [&_input]:px-2 [&_input]:py-1"
            dangerouslySetInnerHTML={{ __html: sanitizedStage }}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-subtle p-4 text-xs">
            <h3 className="font-semibold text-[var(--text)]">Live Focus Trace</h3>
            <ul className="mt-2 space-y-1 font-mono text-[var(--text-muted)]">
              {focusEvents.length === 0 ? <li>Tab inside the stage above to record focus stops.</li> : focusEvents.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          </div>
          <div className="surface-subtle p-4 text-xs">
            <h3 className="font-semibold text-[var(--text)]">Keystroke Log</h3>
            <ul className="mt-2 space-y-1 font-mono text-[var(--text-muted)]">
              {keyLog.length === 0 ? <li>No keystrokes recorded yet.</li> : keyLog.map((k, i) => <li key={i}>{k}</li>)}
            </ul>
          </div>
        </div>

        <div className="surface-card space-y-3 p-4">
          <h3 className="text-sm font-semibold text-[var(--text)]">Manual Verification Verdict</h3>
          <div className="flex flex-wrap gap-2">
            {(["pass", "fail", "untested"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setManualResult(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                  manualResult === status
                    ? "bg-[var(--accent)] text-white"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                {status}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  `${tool.slug}-manual-report.json`,
                  JSON.stringify({ tool: tool.name, manualResult, manualNotes, focusEvents, keyLog }, null, 2),
                  "application/json"
                )
              }
              className="ml-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
            >
              Export Test Log
            </button>
          </div>
          <input
            type="text"
            value={manualNotes}
            onChange={(e) => setManualNotes(e.target.value)}
            placeholder="Record manual observation (e.g., 'All controls reachable with Tab; Escape closes drawer')..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)]"
          />
        </div>
      </div>
    );
  }

  if (tool.engine === "focus-indicator") {
    const ratioVsLight = evaluateContrast(ringColor, "#FFFFFF")?.ratio ?? 1;
    const css = `:focus-visible {\n  outline: ${ringWidth}px solid ${ringColor};\n  outline-offset: ${ringOffset}px;\n}`;
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-xs font-medium text-[var(--text)]">
            Ring Color ({ringColor})
            <input type="color" value={ringColor} onChange={(e) => setRingColor(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full rounded border border-[var(--border)]" />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Width: {ringWidth}px
            <input type="range" min={1} max={6} value={ringWidth} onChange={(e) => setRingWidth(Number(e.target.value))} className="mt-3 block w-full accent-[var(--accent)]" />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Offset: {ringOffset}px
            <input type="range" min={0} max={6} value={ringOffset} onChange={(e) => setRingOffset(Number(e.target.value))} className="mt-3 block w-full accent-[var(--accent)]" />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-[var(--border)] bg-white p-8 text-slate-900">
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            style={{ outline: `${ringWidth}px solid ${ringColor}`, outlineOffset: `${ringOffset}px` }}
          >
            Simulated Focused Button
          </button>
          <a
            href="#preview-link"
            onClick={(e) => e.preventDefault()}
            className="rounded px-2 py-1 text-sm font-medium text-blue-700 underline"
            style={{ outline: `${ringWidth}px solid ${ringColor}`, outlineOffset: `${ringOffset}px` }}
          >
            Simulated Focused Link
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-xs">
          <span>
            Contrast vs White: <strong>{ratioVsLight.toFixed(2)}:1</strong> (
            {ratioVsLight >= 3 ? "Passes 1.4.11 & 2.4.13 3:1" : "Below 3:1"})
          </span>
          <CopyButton value={css} label="Copy :focus-visible CSS" />
        </div>
      </div>
    );
  }

  if (tool.engine === "shortcut-tester") {
    const isSinglePrintable = shortcutInput.trim().length === 1;
    return (
      <div className="space-y-6">
        <div className="surface-card p-5 space-y-3">
          <label htmlFor="key-capture" className="block text-sm font-semibold text-[var(--text)]">
            Press any key or shortcut inside this box to inspect KeyboardEvent
          </label>
          <input
            id="key-capture"
            type="text"
            readOnly
            value={lastKeyEvent ? `Last key: "${lastKeyEvent.key}" (code: ${lastKeyEvent.code})` : "Click here and press keys..."}
            onKeyDown={(e) => {
              if (e.key !== "Tab") e.preventDefault();
              setLastKeyEvent({
                key: e.key,
                code: e.code,
                ctrl: e.ctrlKey,
                alt: e.altKey,
                shift: e.shiftKey,
                meta: e.metaKey,
              });
            }}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 font-mono text-sm text-[var(--text)]"
          />
          {lastKeyEvent && (
            <div className="grid grid-cols-3 gap-2 font-mono text-xs sm:grid-cols-6">
              <div className="rounded bg-[var(--bg-subtle)] p-2">key: {lastKeyEvent.key}</div>
              <div className="rounded bg-[var(--bg-subtle)] p-2">code: {lastKeyEvent.code}</div>
              <div className="rounded bg-[var(--bg-subtle)] p-2">ctrl: {String(lastKeyEvent.ctrl)}</div>
              <div className="rounded bg-[var(--bg-subtle)] p-2">alt: {String(lastKeyEvent.alt)}</div>
              <div className="rounded bg-[var(--bg-subtle)] p-2">shift: {String(lastKeyEvent.shift)}</div>
              <div className="rounded bg-[var(--bg-subtle)] p-2">meta: {String(lastKeyEvent.meta)}</div>
            </div>
          )}
        </div>

        <div className="surface-card p-5 space-y-3">
          <label htmlFor="shortcut-eval" className="block text-sm font-semibold text-[var(--text)]">
            Evaluate App Shortcut Against WCAG 2.1.4 Character Key Shortcuts
          </label>
          <input
            id="shortcut-eval"
            type="text"
            value={shortcutInput}
            onChange={(e) => setShortcutInput(e.target.value)}
            placeholder="e.g., k or Ctrl+K or Shift+/"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm"
          />
          <p className={`text-xs font-medium ${isSinglePrintable ? "text-[var(--warning)]" : "text-[var(--success)]"}`}>
            {isSinglePrintable
              ? `Warning: Single-character key "${shortcutInput}" risks accidental activation by speech-input users. Under WCAG 2.1.4, allow disabling/remapping or restrict activation to component focus.`
              : "Uses modifier keys or multi-key syntax—does not trigger single-character WCAG 2.1.4 speech-input conflicts (verify it doesn't override browser/AT commands)."}
          </p>
        </div>
      </div>
    );
  }

  if (tool.engine === "keyboard-guide") {
    return (
      <div className="space-y-6">
        {tool.mode === "trap-guide" ? (
          <div className="surface-card space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text)]">Interactive Trap Demo (Safe vs. Exit-Enabled)</h3>
              <button
                type="button"
                onClick={() => setTrapSafeMode((p) => !p)}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium"
              >
                Mode: {trapSafeMode ? "Escape Exit Enabled (2.1.2 Pass)" : "Simulated Sticky Control"}
              </button>
            </div>
            <div
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setTrapSafeMode(true);
                  openerRef.current?.focus();
                }
              }}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 space-y-3"
            >
              <p className="text-xs text-[var(--text-secondary)]">
                Press Escape inside this widget to jump focus cleanly back out to the external button below.
              </p>
              <input type="text" defaultValue="Widget input" aria-label="Sample embedded input" className="rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm" />
            </div>
            <button ref={openerRef} type="button" className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white">
              External Page Control (Focus returns here on Escape)
            </button>
          </div>
        ) : (
          <div className="surface-card space-y-4 p-5">
            <h3 className="text-sm font-semibold text-[var(--text)]">Interactive Modal Focus Verification</h3>
            <button
              ref={openerRef}
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            >
              Open Reference Modal
            </button>
            {modalOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="guide-dlg-title"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setModalOpen(false);
                    setTimeout(() => openerRef.current?.focus(), 10);
                  }
                }}
                className="rounded-xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5 shadow-lg"
              >
                <h4 id="guide-dlg-title" className="font-semibold">Reference Dialog</h4>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Press Escape or Close—focus returns to &quot;Open Reference Modal&quot;.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setModalOpen(false);
                    setTimeout(() => openerRef.current?.focus(), 10);
                  }}
                  className="mt-3 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium"
                >
                  Close Modal
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (tool.engine === "touch-target") {
    const passesAA = targetW >= 24 && targetH >= 24;
    const passesAAA = targetW >= 44 && targetH >= 44;
    const spacingOffsetOk = targetW + targetGap >= 24 && targetH + targetGap >= 24;
    const targetCss = `.touch-target {\n  min-width: ${Math.max(targetW, 24)}px;\n  min-height: ${Math.max(targetH, 24)}px;\n}`;

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-xs font-medium text-[var(--text)]">
            Width: {targetW}px
            <input type="range" min={12} max={64} value={targetW} onChange={(e) => setTargetW(Number(e.target.value))} className="mt-2 block w-full accent-[var(--accent)]" />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Height: {targetH}px
            <input type="range" min={12} max={64} value={targetH} onChange={(e) => setTargetH(Number(e.target.value))} className="mt-2 block w-full accent-[var(--accent)]" />
          </label>
          <label className="text-xs font-medium text-[var(--text)]">
            Gap to Adjacent Target: {targetGap}px
            <input type="range" min={0} max={32} value={targetGap} onChange={(e) => setTargetGap(Number(e.target.value))} className="mt-2 block w-full accent-[var(--accent)]" />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-10" style={{ gap: `${targetGap}px` }}>
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              style={{ width: `${targetW}px`, height: `${targetH}px` }}
              className="flex items-center justify-center rounded border border-[var(--accent)] bg-[var(--accent)] text-xs font-bold text-white"
            >
              {n}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className={`rounded-xl border p-4 text-xs ${passesAA ? "border-[var(--success)]/30 bg-[var(--success-soft)]/40" : "border-[var(--danger)]/30 bg-[var(--danger-soft)]/40"}`}>
            <strong>WCAG 2.5.8 Target Size (AA 24×24px):</strong>{" "}
            {passesAA ? "PASS" : spacingOffsetOk ? "PASS via 24px spacing offset" : "FAIL"}
          </div>
          <div className={`rounded-xl border p-4 text-xs ${passesAAA ? "border-[var(--success)]/30 bg-[var(--success-soft)]/40" : "border-[var(--warning)]/30 bg-[var(--warning-soft)]/40"}`}>
            <strong>WCAG 2.5.5 Target Size (AAA 44×44px):</strong> {passesAAA ? "PASS" : "Below 44×44px"}
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <code className="text-xs">{targetW}×{targetH}px</code>
            <CopyButton value={targetCss} label="Copy CSS" />
          </div>
        </div>
      </div>
    );
  }

  if (tool.engine === "mobile-viewport") {
    const activeW = landscape ? 667 : viewportWidth;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {[320, 360, 390, 768].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => {
                setLandscape(false);
                setViewportWidth(w);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                !landscape && viewportWidth === w
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {w}px {w === 320 ? "(400% Reflow)" : ""}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setLandscape((p) => !p)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              landscape ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            {landscape ? "Landscape (667px)" : "Switch Landscape"}
          </button>
          <select
            aria-label="Text scaling percentage"
            value={scalePct}
            onChange={(e) => setScalePct(Number(e.target.value))}
            className="ml-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
          >
            <option value={100}>Text Scale: 100%</option>
            <option value={150}>Text Scale: 150%</option>
            <option value={200}>Text Scale: 200%</option>
          </select>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          <div
            ref={viewportRef}
            style={{ width: `${activeW}px`, fontSize: `${(16 * scalePct) / 100}px` }}
            className="mx-auto overflow-x-auto rounded-xl border-2 border-[var(--border-strong)] bg-white p-4 text-slate-900 shadow-sm"
          >
            <div dangerouslySetInnerHTML={{ __html: sanitizedStage }} />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs">
          <span>
            Active Viewport: <strong>{activeW}px</strong> · Scale: <strong>{scalePct}%</strong>
          </span>
          {overflowPx > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--danger)]">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Horizontal overflow detected (+{overflowPx}px)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Reflows cleanly within {activeW}px (0px horizontal overflow)
            </span>
          )}
        </div>

        <div>
          <label htmlFor="vp-html" className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
            Test Custom Sanitized HTML Inside Viewport
          </label>
          <textarea
            id="vp-html"
            rows={4}
            value={stageHtml}
            onChange={(e) => setStageHtml(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  // mobile-checklist (shared interactive persistent checklist)
  const items = CHECKLIST_BANK[tool.mode] ?? CHECKLIST_BANK.mobile ?? [];
  const completedCount = items.filter((i) => checkedMap[i.id]).length;

  const toggleItem = (id: string) => {
    const next = { ...checkedMap, [id]: !checkedMap[id] };
    setCheckedMap(next);
    writeLocalJson(checklistKey, next);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
        <span className="text-sm font-semibold text-[var(--text)]">
          Verified {completedCount} of {items.length} checkpoints (saved locally)
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              triggerFileDownload(
                `${tool.slug}.json`,
                JSON.stringify(items.map((i) => ({ ...i, verified: Boolean(checkedMap[i.id]) })), null, 2),
                "application/json"
              )
            }
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setCheckedMap({});
              writeLocalJson(checklistKey, {});
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text-muted)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 hover:bg-[var(--bg-subtle)]">
              <input
                type="checkbox"
                checked={Boolean(checkedMap[item.id])}
                onChange={() => toggleItem(item.id)}
                className="mt-1 h-4 w-4 accent-[var(--accent)]"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--text)]">{item.text}</p>
                <span className="mt-1 inline-block rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                  WCAG {item.wcag}
                </span>
              </div>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
