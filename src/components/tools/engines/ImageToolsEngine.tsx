"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, Upload } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { analyzeHtmlDocument } from "@/lib/html-analysis/dom-analyzer";
import { ScoreGauge } from "@/components/accessibility/ScoreGauge";
import { IssueList } from "@/components/accessibility/IssueList";
import { CopyButton } from "@/components/common/CopyButton";
import {
  MAX_IMAGE_FILE_BYTES,
  sanitizeHtmlForPreview,
  validateFileUpload,
} from "@/lib/validation/file-validation";

const SAMPLE_IMAGE_HTML = `<section aria-label="Product gallery">
  <img src="/hero-banner.jpg" alt="Engineers pairing on a laptop">
  <img src="/chart-q3.png">
  <img src="/divider.png" alt="">
  <a href="/cart"><img src="/cart.svg" alt=""></a>
  <img src="/avatar.jpg" alt="IMG_2026_09.jpg">
  <input type="image" src="/go.png" alt="Submit search">
</section>`;

const SAMPLE_SVG = `<div class="icons">
  <button type="button" aria-label="Download PDF">
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
      <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" stroke="currentColor" stroke-width="2" fill="none"/>
    </svg>
  </button>

  <svg role="img" aria-labelledby="chart-title" aria-describedby="chart-desc" viewBox="0 0 120 40" width="120" height="40">
    <title id="chart-title">Pass rate sparkline</title>
    <desc id="chart-desc">Accessibility check pass rate improved from 62% to 94%.</desc>
    <polyline points="5,35 45,25 80,15 115,5" fill="none" stroke="#2563EB" stroke-width="3"/>
  </svg>

  <svg viewBox="0 0 24 24" width="24" height="24">
    <circle cx="12" cy="12" r="9" fill="#2563EB"/>
  </svg>
</div>`;

function lintAltDraft(alt: string, role: string): string[] {
  const warnings: string[] = [];
  if (role === "decorative" && alt.trim().length > 0) {
    warnings.push("Decorative images should have empty alt=\"\" so screen readers skip them.");
  }
  if (role !== "decorative" && alt.trim().length === 0) {
    warnings.push("Informative or functional images require descriptive alt text.");
  }
  if (/^(image of|photo of|picture of|graphic of|icon of)/i.test(alt.trim())) {
    warnings.push("Avoid starting with 'image of' or 'photo of'—screen readers already announce the image role.");
  }
  if (/\.(png|jpe?g|gif|webp|svg)$/i.test(alt.trim())) {
    warnings.push("Alt text looks like a filename. Replace it with a meaningful description.");
  }
  if (alt.trim().length > 125) {
    warnings.push("Alt text exceeds 125 characters; consider moving extended explanation into nearby text or <figcaption>.");
  }
  return warnings;
}

export function ImageToolsEngine({ tool }: { tool: ToolDefinition }) {
  const [htmlInput, setHtmlInput] = useState(
    tool.engine === "svg-inspector" ? SAMPLE_SVG : SAMPLE_IMAGE_HTML
  );
  const [sanitizedSvg, setSanitizedSvg] = useState("");
  const [imageRole, setImageRole] = useState<"informative" | "functional" | "decorative" | "complex">("informative");
  const [altText, setAltText] = useState("Line chart showing accessibility test coverage reaching 92%");
  const [captionText, setCaptionText] = useState("Figure 1. Quarterly accessibility coverage across core templates.");
  const [localImgUrl, setLocalImgUrl] = useState<string | null>(null);
  const [imgMeta, setImgMeta] = useState<{
    name: string;
    type: string;
    sizeKb: number;
    width: number;
    height: number;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (localImgUrl) URL.revokeObjectURL(localImgUrl);
    };
  }, [localImgUrl]);

  useEffect(() => {
    if (tool.engine === "svg-inspector") {
      sanitizeHtmlForPreview(htmlInput).then(setSanitizedSvg);
    }
  }, [htmlInput, tool.engine]);

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    const check = validateFileUpload(
      file,
      [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"],
      MAX_IMAGE_FILE_BYTES
    );
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }
    setUploadError(null);
    if (localImgUrl) URL.revokeObjectURL(localImgUrl);
    const url = URL.createObjectURL(file);
    setLocalImgUrl(url);
    const img = new window.Image();
    img.onload = () => {
      setImgMeta({
        name: file.name,
        type: file.type || "image/*",
        sizeKb: Math.round(file.size / 1024),
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.src = url;
  };

  if (tool.engine === "alt-assistant") {
    const warnings = lintAltDraft(altText, imageRole);
    const duplicateCaption =
      tool.mode === "caption" &&
      altText.trim().length > 0 &&
      altText.trim().toLowerCase() === captionText.trim().toLowerCase();

    const effectiveAlt = imageRole === "decorative" ? "" : altText.trim();
    const generatedHtml =
      tool.mode === "caption"
        ? `<figure>\n  <img src="${imgMeta?.name ?? "diagram.png"}" alt="${effectiveAlt}"${
            imgMeta ? ` width="${imgMeta.width}" height="${imgMeta.height}"` : ""
          }>\n  <figcaption>${captionText.trim()}</figcaption>\n</figure>`
        : `<img src="${imgMeta?.name ?? "image.png"}" alt="${effectiveAlt}"${
            imgMeta ? ` width="${imgMeta.width}" height="${imgMeta.height}"` : ""
          }>`;

    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                1. Preview Local Image (Optional)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-subtle)] p-5 text-center hover:border-[var(--accent)]">
                <Upload className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span className="mt-2 text-xs font-medium text-[var(--text)]">
                  Upload image locally (PNG, JPG, WebP, SVG)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFile(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>
              {uploadError && <p role="alert" className="mt-1 text-xs text-[var(--danger)]">{uploadError}</p>}
              {localImgUrl && (
                <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={localImgUrl} alt={effectiveAlt} className="max-h-48 w-auto rounded-lg object-contain" />
                  {imgMeta && (
                    <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
                      {imgMeta.name} · {imgMeta.width}×{imgMeta.height}px · {imgMeta.sizeKb} KB
                    </p>
                  )}
                </div>
              )}
            </div>

            {tool.mode !== "caption" && (
              <div>
                <span className="mb-2 block text-sm font-medium text-[var(--text)]">
                  2. Image Role (W3C Decision Tree)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ["informative", "Informative Photo/Chart"],
                      ["functional", "Functional (Inside Link/Button)"],
                      ["decorative", "Purely Decorative (alt=\"\")"],
                      ["complex", "Complex Diagram"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setImageRole(val)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium ${
                        imageRole === val
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="draft-alt" className="mb-1.5 flex justify-between text-sm font-medium text-[var(--text)]">
                <span>Draft alt attribute</span>
                <span className="font-mono text-xs text-[var(--text-muted)]">{altText.length} chars</span>
              </label>
              <textarea
                id="draft-alt"
                rows={3}
                disabled={imageRole === "decorative"}
                value={imageRole === "decorative" ? "" : altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder={
                  imageRole === "functional"
                    ? "Describe the button action or link destination..."
                    : "Describe the image's meaning in context..."
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--text)] disabled:opacity-50"
              />
            </div>

            {tool.mode === "caption" && (
              <div>
                <label htmlFor="draft-caption" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
                  Visible &lt;figcaption&gt;
                </label>
                <input
                  id="draft-caption"
                  type="text"
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="surface-subtle p-4 space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text)]">Automated Lint Feedback</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Note: Automated checks inspect phrasing patterns only—human review confirms whether
                the description matches the actual visual content.
              </p>
              {warnings.length === 0 && !duplicateCaption ? (
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--success)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  No phrasing anti-patterns detected.
                </div>
              ) : (
                <ul className="space-y-1.5 text-xs text-[var(--warning)]">
                  {warnings.map((w) => (
                    <li key={w} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{w}</span>
                    </li>
                  ))}
                  {duplicateCaption && (
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>alt and &lt;figcaption&gt; are identical, which causes screen readers to repeat the text twice.</span>
                    </li>
                  )}
                </ul>
              )}
            </div>

            <div className="surface-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Generated HTML Markup
                </span>
                <CopyButton value={generatedHtml} label="Copy HTML" />
              </div>
              <pre className="overflow-x-auto rounded-lg bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text)]">
                <code>{generatedHtml}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tool.engine === "image-inspector") {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const ratioDiv = imgMeta ? gcd(imgMeta.width, imgMeta.height) : 1;
    const tagSnippet = imgMeta
      ? `<img src="${imgMeta.name}" alt="Describe image purpose" width="${imgMeta.width}" height="${imgMeta.height}" decoding="async">`
      : "";

    return (
      <div className="space-y-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--bg-subtle)] p-8 text-center hover:border-[var(--accent)]">
          <Upload className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          <span className="mt-2 text-sm font-semibold text-[var(--text)]">
            Select a local image to inspect dimensions &amp; CLS attributes
          </span>
          <span className="mt-1 text-xs text-[var(--text-muted)]">
            PNG, JPEG, WebP, GIF, or SVG up to 10 MB · Processed locally in browser
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageFile(e.target.files?.[0])}
            className="sr-only"
          />
        </label>

        {uploadError && <p role="alert" className="text-sm text-[var(--danger)]">{uploadError}</p>}

        {imgMeta && localImgUrl && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="surface-card flex items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={localImgUrl} alt="Local preview" className="max-h-64 w-auto rounded-lg object-contain" />
            </div>
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="surface-subtle p-3">
                  <dt className="text-xs text-[var(--text-muted)]">Intrinsic Size</dt>
                  <dd className="font-mono font-bold text-[var(--text)]">
                    {imgMeta.width} × {imgMeta.height}px
                  </dd>
                </div>
                <div className="surface-subtle p-3">
                  <dt className="text-xs text-[var(--text-muted)]">Aspect Ratio</dt>
                  <dd className="font-mono font-bold text-[var(--text)]">
                    {imgMeta.width / ratioDiv}:{imgMeta.height / ratioDiv}
                  </dd>
                </div>
                <div className="surface-subtle p-3">
                  <dt className="text-xs text-[var(--text-muted)]">File Size</dt>
                  <dd className="font-mono font-bold text-[var(--text)]">{imgMeta.sizeKb} KB</dd>
                </div>
                <div className="surface-subtle p-3">
                  <dt className="text-xs text-[var(--text-muted)]">MIME Type</dt>
                  <dd className="font-mono font-bold text-[var(--text)]">{imgMeta.type}</dd>
                </div>
              </dl>

              <div className="surface-card p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    CLS-Safe Markup
                  </span>
                  <CopyButton value={tagSnippet} label="Copy &lt;img&gt;" />
                </div>
                <pre className="overflow-x-auto text-xs text-[var(--text)]">
                  <code>{tagSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // HTML / SVG analysis modes (image-alt, svg-inspector, image-report)
  const focus = tool.engine === "svg-inspector" ? "svg" : "images";
  const analysis = analyzeHtmlDocument(htmlInput, tool.slug, tool.name, focus);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="img-html-input" className="text-sm font-medium text-[var(--text)]">
            {tool.engine === "svg-inspector" ? "Inline SVG or HTML Markup" : "HTML Markup Containing Images"}
          </label>
          <button
            type="button"
            onClick={() =>
              setHtmlInput(tool.engine === "svg-inspector" ? SAMPLE_SVG : SAMPLE_IMAGE_HTML)
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Sample
          </button>
        </div>
        <textarea
          id="img-html-input"
          rows={7}
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text)]"
        />
      </div>

      {tool.engine === "svg-inspector" && analysis.svgs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-card p-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">Detected &lt;svg&gt; Inventory</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {analysis.svgs.map((svg, idx) => (
                <li key={idx} className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text)]">SVG #{idx + 1}</span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      role: {svg.role ?? "none"} · aria-hidden: {svg.ariaHidden ?? "false"}
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    &lt;title&gt;: {svg.hasTitle ? svg.titleText : "None"} · &lt;desc&gt;:{" "}
                    {svg.hasDesc ? svg.descText : "None"}
                  </p>
                  <p className="mt-0.5 text-[var(--accent)]">
                    Computed Accessible Name: {svg.accessibleName || "(Empty)"}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface-card p-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">Sanitized Preview</h3>
            <div
              className="mt-3 flex flex-wrap items-center gap-4 rounded-lg border border-[var(--border)] bg-white p-4 text-slate-900"
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          </div>
        </div>
      )}

      {tool.engine !== "svg-inspector" && analysis.images.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[var(--bg-subtle)]">
              <tr>
                <th className="border-b border-[var(--border)] p-3 font-semibold">Image Src</th>
                <th className="border-b border-[var(--border)] p-3 font-semibold">Alt Status</th>
                <th className="border-b border-[var(--border)] p-3 font-semibold">Alt Text</th>
              </tr>
            </thead>
            <tbody>
              {analysis.images.map((img, i) => (
                <tr key={i} className="border-b border-[var(--border)] last:border-none">
                  <td className="p-3 font-mono">{img.src}</td>
                  <td className="p-3">
                    {!img.hasAlt
                      ? "Missing alt attribute"
                      : img.isEmptyAlt
                      ? 'Decorative (alt="")'
                      : "Descriptive alt present"}
                  </td>
                  <td className="p-3">{img.alt ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ScoreGauge summary={analysis.summary} />
      <IssueList summary={analysis.summary} />
    </div>
  );
}
