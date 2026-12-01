import { z } from "zod";

export const MAX_HTML_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_PDF_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export const htmlInputSchema = z
  .string()
  .min(1, "Please enter or upload HTML markup to analyze.")
  .max(500_000, "HTML input exceeds the 500,000 character browser limit.");

export function validateFileUpload(
  file: File,
  allowedExtensions: string[],
  maxBytes: number
): { valid: true } | { valid: false; error: string } {
  if (!file || file.size === 0) {
    return { valid: false, error: "The selected file is empty." };
  }
  if (file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(0);
    return { valid: false, error: `File exceeds maximum allowed browser limit of ${mb} MB.` };
  }
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));
  if (!hasAllowedExt) {
    return {
      valid: false,
      error: `Unsupported file type. Expected: ${allowedExtensions.join(", ")}.`,
    };
  }
  return { valid: true };
}

/**
 * Sanitizes untrusted HTML in the browser using DOMPurify so scripts,
 * event handlers, and dangerous URLs are stripped before preview rendering.
 */
export async function sanitizeHtmlForPreview(rawHtml: string): Promise<string> {
  if (typeof window === "undefined") return "";
  const DOMPurify = (await import("dompurify")).default;
  return DOMPurify.sanitize(rawHtml, {
    FORBID_TAGS: ["script", "style", "object", "embed", "applet", "base", "meta"],
    FORBID_ATTR: [
      "onerror",
      "onload",
      "onclick",
      "onmouseover",
      "onfocus",
      "onblur",
      "onchange",
      "onsubmit",
      "onkeydown",
      "onkeyup",
    ],
    ALLOW_ARIA_ATTR: true,
    ADD_ATTR: ["target", "tabindex", "role", "scope", "headers", "lang", "alt", "title"],
  });
}
