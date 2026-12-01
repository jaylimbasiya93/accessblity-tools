"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileText, RotateCcw, Upload } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { MAX_PDF_FILE_BYTES, validateFileUpload } from "@/lib/validation/file-validation";
import { triggerFileDownload } from "@/lib/reports/report-exporter";
import { readLocalJson, writeLocalJson } from "@/lib/storage/local-store";

interface PdfPageSummary {
  pageNumber: number;
  textItemCount: number;
  charCount: number;
  extractedText: string;
  hasStructTree: boolean;
  structNodeCount: number;
  annotationCount: number;
  likelyScanned: boolean;
}

interface PdfInspectionReport {
  fileName: string;
  fileSizeKb: number;
  numPages: number;
  pagesInspected: number;
  title: string;
  author: string;
  subject: string;
  creator: string;
  producer: string;
  pdfFormatVersion: string;
  outlineCount: number;
  outlineTitles: string[];
  pages: PdfPageSummary[];
}

const DOC_CHECKLIST_ITEMS = [
  { id: "d1", label: "Document Title set in metadata (not filename)", wcag: "2.4.2" },
  { id: "d2", label: "Primary document language declared", wcag: "3.1.1" },
  { id: "d3", label: "True Heading 1–6 styles used sequentially (no bold-only headings)", wcag: "1.3.1 / 2.4.6" },
  { id: "d4", label: "Bookmarks generated for multi-page documents", wcag: "2.4.5" },
  { id: "d5", label: "All meaningful images & charts have concise alt text", wcag: "1.1.1" },
  { id: "d6", label: "Decorative borders/headers/footers marked as Artifacts", wcag: "1.1.1" },
  { id: "d7", label: "Data tables include header row/column designations without merged cells", wcag: "1.3.1" },
  { id: "d8", label: "Hyperlinks use descriptive text instead of raw URLs", wcag: "2.4.4" },
  { id: "d9", label: "Text and chart colors maintain >= 4.5:1 / 3:1 contrast", wcag: "1.4.3 / 1.4.11" },
  { id: "d10", label: "Exported as Tagged PDF (never 'Print to PDF')", wcag: "1.3.1 / 1.3.2" },
];

function parseDocumentHeadings(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (/<\s*h[1-6]\b/i.test(trimmed)) {
    const doc = new DOMParser().parseFromString(trimmed, "text/html");
    return Array.from(doc.querySelectorAll("h1,h2,h3,h4,h5,h6")).map((el) => ({
      level: Number(el.tagName.slice(1)),
      text: el.textContent?.trim() || "(Empty heading)",
    }));
  }
  const lines = trimmed.split(/\r?\n/);
  const headings: { level: number; text: string }[] = [];
  let inCode = false;
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = line.match(/^(#{1,6})\s+(.+)$/);
    if (m && m[1] && m[2]) {
      headings.push({ level: m[1].length, text: m[2].trim() });
    }
  }
  return headings;
}

export function PdfDocumentEngine({ tool }: { tool: ToolDefinition }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<PdfInspectionReport | null>(null);
  const [docSource, setDocSource] = useState(
    `# Annual Accessibility Report 2026\n\n## Executive Summary\n\n### Key Metrics\n\n#### Skipped Subsection Warning Demo\n\n## Remediation Roadmap`
  );
  const [docChecked, setDocChecked] = useState<Record<string, boolean>>(() =>
    readLocalJson<Record<string, boolean>>("doc_checklist", {})
  );

  if (tool.engine === "document-outline") {
    const headings = parseDocumentHeadings(docSource);
    let prev = 0;
    const annotated = headings.map((h) => {
      const skipped = prev > 0 && h.level > prev + 1 ? prev : null;
      prev = h.level;
      return { ...h, skipped };
    });

    return (
      <div className="space-y-6">
        <div>
          <label htmlFor="doc-outline-src" className="mb-2 block text-sm font-medium text-[var(--text)]">
            Paste Markdown (# Headings) or HTML (&lt;h1&gt;–&lt;h6&gt;) Document Content
          </label>
          <textarea
            id="doc-outline-src"
            rows={8}
            value={docSource}
            onChange={(e) => setDocSource(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
          />
        </div>

        <div className="surface-card p-5">
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Extracted Document Heading Outline ({annotated.length} headings)
          </h3>
          {annotated.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--text-muted)]">No headings detected.</p>
          ) : (
            <ul className="mt-3 space-y-1.5 text-xs">
              {annotated.map((h, i) => (
                <li
                  key={i}
                  style={{ paddingLeft: `${(h.level - 1) * 16}px` }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono font-bold text-[var(--accent)]">
                    H{h.level}
                  </span>
                  <span className="text-[var(--text)]">{h.text}</span>
                  {h.skipped !== null && (
                    <span className="rounded bg-[var(--warning-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--warning)]">
                      Skipped from H{h.skipped}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (tool.engine === "document-checklist") {
    const doneCount = DOC_CHECKLIST_ITEMS.filter((i) => docChecked[i.id]).length;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
          <span className="text-sm font-semibold text-[var(--text)]">
            {doneCount} / {DOC_CHECKLIST_ITEMS.length} checkpoints verified (saved locally)
          </span>
          <button
            type="button"
            onClick={() => {
              setDocChecked({});
              writeLocalJson("doc_checklist", {});
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <ul className="space-y-2.5">
          {DOC_CHECKLIST_ITEMS.map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 hover:bg-[var(--bg-subtle)]">
                <input
                  type="checkbox"
                  checked={Boolean(docChecked[item.id])}
                  onChange={() => {
                    const next = { ...docChecked, [item.id]: !docChecked[item.id] };
                    setDocChecked(next);
                    writeLocalJson("doc_checklist", next);
                  }}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">{item.label}</p>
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

  // pdf-inspector using dynamic pdfjs-dist locally
  const handlePdfUpload = async (file: File | undefined) => {
    if (!file) return;
    const check = validateFileUpload(file, [".pdf"], MAX_PDF_FILE_BYTES);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const buffer = await file.arrayBuffer();
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;

      const meta = await pdf.getMetadata().catch(() => null);
      const info = (meta?.info ?? {}) as Record<string, unknown>;
      const outline = await pdf.getOutline().catch(() => null);
      const outlineTitles = Array.isArray(outline)
        ? outline.map((item) => String(item.title ?? "Untitled bookmark")).slice(0, 30)
        : [];

      const maxPagesToInspect = Math.min(pdf.numPages, 25);
      const pages: PdfPageSummary[] = [];

      for (let p = 1; p <= maxPagesToInspect; p++) {
        const page = await pdf.getPage(p);
        const textContent = await page.getTextContent();
        const items = textContent.items ?? [];
        const extractedText = items
          .map((it) => ("str" in it ? it.str : ""))
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        const structTree = await page.getStructTree().catch(() => null);
        const annotations = await page.getAnnotations().catch(() => []);
        const structNodeCount =
          structTree && Array.isArray(structTree.children) ? structTree.children.length : 0;

        pages.push({
          pageNumber: p,
          textItemCount: items.length,
          charCount: extractedText.length,
          extractedText: extractedText.slice(0, 1200),
          hasStructTree: Boolean(structTree),
          structNodeCount,
          annotationCount: Array.isArray(annotations) ? annotations.length : 0,
          likelyScanned: extractedText.length === 0,
        });
      }

      setReport({
        fileName: file.name,
        fileSizeKb: Math.round(file.size / 1024),
        numPages: pdf.numPages,
        pagesInspected: maxPagesToInspect,
        title: String(info.Title ?? ""),
        author: String(info.Author ?? ""),
        subject: String(info.Subject ?? ""),
        creator: String(info.Creator ?? ""),
        producer: String(info.Producer ?? ""),
        pdfFormatVersion: String(info.PDFFormatVersion ?? "Unknown"),
        outlineCount: outlineTitles.length,
        outlineTitles,
        pages,
      });
    } catch {
      setError(
        "Unable to parse this PDF file in the browser. It may be corrupted, encrypted with a password, or use unsupported compression."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--warning)]/30 bg-[var(--warning-soft)]/50 px-4 py-3 text-xs text-[var(--text-secondary)]">
        <strong>Important PDF Inspection Scope:</strong> PDF.js inspects metadata, outlines,
        extractable text streams, and available page structure trees locally in read-only mode
        (your document is never modified or uploaded). It does <strong>not</strong> perform full
        PDF/UA (ISO 14289) validation or verify complete visual reading order.
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-subtle)] p-8 text-center hover:border-[var(--accent)]">
        <Upload className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
        <span className="mt-2 text-sm font-semibold text-[var(--text)]">
          {loading ? "Inspecting PDF locally with PDF.js..." : "Select a local PDF file to inspect"}
        </span>
        <span className="mt-1 text-xs text-[var(--text-muted)]">
          Up to 25 MB · Read-only local browser inspection
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => handlePdfUpload(e.target.files?.[0])}
          className="sr-only"
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      {report && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold text-[var(--text)]">{report.fileName}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {report.numPages} page(s) · {report.fileSizeKb} KB · PDF {report.pdfFormatVersion}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(
                  `${report.fileName}-inspection.json`,
                  JSON.stringify(report, null, 2),
                  "application/json"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export Inspection JSON
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card p-4 text-xs">
              <p className="text-[var(--text-muted)]">Document Title</p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {report.title || "Missing (Fails 2.4.2 check)"}
              </p>
            </div>
            <div className="surface-card p-4 text-xs">
              <p className="text-[var(--text-muted)]">Bookmarks / Outline</p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {report.outlineCount} top-level item(s)
              </p>
            </div>
            <div className="surface-card p-4 text-xs">
              <p className="text-[var(--text-muted)]">Structure Tree Detected</p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {report.pages.some((p) => p.hasStructTree) ? "Yes (Partial tags found)" : "No structure tree detected"}
              </p>
            </div>
            <div className="surface-card p-4 text-xs">
              <p className="text-[var(--text-muted)]">Image-Only / Scanned Pages</p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {report.pages.filter((p) => p.likelyScanned).length} of {report.pagesInspected} inspected
              </p>
            </div>
          </div>

          <div className="surface-card p-5">
            <h4 className="text-sm font-semibold text-[var(--text)]">Metadata Summary</h4>
            <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
              <div><dt className="text-[var(--text-muted)]">Title</dt><dd className="font-medium">{report.title || "—"}</dd></div>
              <div><dt className="text-[var(--text-muted)]">Author</dt><dd className="font-medium">{report.author || "—"}</dd></div>
              <div><dt className="text-[var(--text-muted)]">Subject</dt><dd className="font-medium">{report.subject || "—"}</dd></div>
              <div><dt className="text-[var(--text-muted)]">Creator / Producer</dt><dd className="font-medium">{[report.creator, report.producer].filter(Boolean).join(" / ") || "—"}</dd></div>
            </dl>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[var(--text)]">
              Per-Page Text Stream &amp; Structure Summary (First {report.pagesInspected} pages)
            </h4>
            {report.pages.map((p) => (
              <details key={p.pageNumber} className="surface-card p-4">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span>
                    Page {p.pageNumber} · {p.charCount} chars · {p.annotationCount} annotations ·{" "}
                    {p.hasStructTree ? `StructTree (${p.structNodeCount} root nodes)` : "No StructTree"}
                  </span>
                  {p.likelyScanned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 text-[var(--danger)]">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      0 text chars (likely scanned image)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[var(--success)]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Extractable text present
                    </span>
                  )}
                </summary>
                <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-[var(--bg-subtle)] p-3 text-[11px] text-[var(--text-secondary)]">
                  {p.extractedText || "No extractable text layer found on this page."}
                </pre>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
