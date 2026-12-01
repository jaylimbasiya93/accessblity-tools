import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Accessibility & Legal Disclaimer",
  description:
    "Important disclaimer regarding automated accessibility testing coverage, PDF.js inspection scope, readability estimates, and legal compliance.",
  alternates: { canonical: absoluteUrl("/disclaimer") },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Disclaimer" }]} />
      <article className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">Disclaimer</h1>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">
            Automated Testing Does Not Equal Full Compliance
          </h2>
          <p>
            No automated accessibility checker can verify every WCAG 2.2 requirement. Tools on
            AccessMate cannot automatically determine whether alt text accurately describes an
            image&apos;s meaning, verify full keyboard interaction across third-party scripts,
            replace screen-reader usability testing, or certify compliance with ADA, Section 508,
            EN 301 549, or other regulations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">
            PDF &amp; Readability Tool Scope
          </h2>
          <p>
            PDF inspection powered by PDF.js examines document metadata, outlines, extractable
            text, and structure trees where available; it does not constitute formal PDF/UA (ISO
            14289) validation. Similarly, Flesch readability scores are English-language statistical
            estimates and may not generalize to every language or technical domain.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">Not Legal Advice</h2>
          <p>
            Content, checklists, and generated accessibility statements on this website are for
            informational and engineering assistance only and do not constitute legal advice.
          </p>
        </section>
      </article>
    </div>
  );
}
