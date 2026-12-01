import type { AccessibilityIssue, AnalysisSummary } from "@/types/analysis";

export function triggerFileDownload(filename: string, content: string | Blob, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportIssuesAsCsv(issues: AccessibilityIssue[]): string {
  const headers = [
    "ID",
    "Rule",
    "Title",
    "Severity",
    "Verification",
    "WCAG Criteria",
    "Description",
    "Suggested Fix",
    "Snippet",
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = issues.map((issue) =>
    [
      issue.id,
      issue.ruleId,
      issue.title,
      issue.severity,
      issue.verification,
      issue.wcagCriteria.join("; "),
      issue.description,
      issue.suggestedFix,
      issue.elementSnippet ?? "",
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function exportSummaryAsHtmlReport(summary: AnalysisSummary): string {
  const issueBlocks = summary.issues
    .map(
      (issue) => `
      <article style="border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:14px;background:#fff;">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong style="font-size:16px;color:#0f172a;">${escapeHtml(issue.title)}</strong>
          <span style="font-size:12px;padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#334155;">
            ${escapeHtml(issue.severity.toUpperCase())} • ${escapeHtml(issue.verification)}
          </span>
        </div>
        <p style="margin:6px 0;color:#334155;font-size:14px;">${escapeHtml(issue.description)}</p>
        <p style="margin:6px 0;color:#475569;font-size:13px;"><strong>Why it matters:</strong> ${escapeHtml(issue.whyItMatters)}</p>
        <p style="margin:6px 0;color:#475569;font-size:13px;"><strong>WCAG:</strong> ${escapeHtml(issue.wcagCriteria.join(", ") || "Best practice")}</p>
        <p style="margin:6px 0;color:#0f172a;font-size:13px;"><strong>Suggested fix:</strong> ${escapeHtml(issue.suggestedFix)}</p>
        ${
          issue.elementSnippet
            ? `<pre style="background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:6px;overflow:auto;font-size:12px;">${escapeHtml(issue.elementSnippet)}</pre>`
            : ""
        }
      </article>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(summary.toolName)} — Accessibility Report</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:920px;margin:32px auto;padding:0 20px;background:#f8fafc;color:#0f172a;line-height:1.55;">
  <header style="border-bottom:2px solid #e2e8f0;padding-bottom:16px;margin-bottom:24px;">
    <h1 style="margin:0 0 6px 0;font-size:24px;">${escapeHtml(summary.toolName)} Report</h1>
    <p style="margin:0;color:#475569;font-size:14px;">Generated locally in browser on ${escapeHtml(summary.timestamp)}</p>
  </header>
  <section style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:24px;">
    <p style="margin:0 0 8px 0;"><strong>Checks Run:</strong> ${summary.totalChecks} | <strong>Issues Found:</strong> ${summary.issueCount}</p>
    <p style="margin:0;font-size:13px;color:#475569;">${escapeHtml(summary.automatedNote)}</p>
  </section>
  <section>
    <h2 style="font-size:18px;margin-bottom:12px;">Findings</h2>
    ${issueBlocks || "<p>No automated issues detected in the inspected snippet. Manual keyboard and screen-reader testing is still required.</p>"}
  </section>
</body>
</html>`;
}

export async function exportZipBundle(
  bundleName: string,
  files: { filename: string; content: string }[]
): Promise<void> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  for (const f of files) {
    zip.file(f.filename, f.content);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  triggerFileDownload(bundleName, blob, "application/zip");
}
