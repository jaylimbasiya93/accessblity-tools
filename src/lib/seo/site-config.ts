export const SITE_CONFIG = {
  name: "AccessMate",
  fullName: "AccessMate — Accessibility Toolkit",
  tagline: "Free Browser-Local Accessibility & WCAG 2.2 Toolkit",
  description:
    "Professional, privacy-first accessibility tools for developers, designers, and teams on accessmate.site. Test color contrast, HTML semantics, ARIA, keyboard navigation, readability, and PDFs locally in your browser.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://accessmate.site",
  contactEmail: "hello@accessmate.site",
  wcagVersion: "WCAG 2.2",
};

export function absoluteUrl(path: string): string {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
