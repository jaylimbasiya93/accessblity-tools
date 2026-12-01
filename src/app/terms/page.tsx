import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms and Conditions governing use of the AccessMate free online accessibility toolkit and educational documentation.",
  alternates: { canonical: absoluteUrl("/terms") },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Terms and Conditions" }]} />
      <article className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Terms and Conditions
        </h1>
        <p className="text-xs text-[var(--text-muted)]">Last updated: December 2026</p>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">1. Acceptance of Terms</h2>
          <p>
            By accessing and using {SITE_CONFIG.name}, you agree to these Terms and Conditions. All
            tools and guides are provided free of charge for educational, design, development, and
            internal QA purposes.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">2. No Warranty or Compliance Guarantee</h2>
          <p>
            {SITE_CONFIG.name} is provided &ldquo;as is&rdquo; without warranties of any kind.
            Automated checks, calculators, checklists, and generated code snippets assist human
            evaluation and do not guarantee legal or WCAG conformance.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">3. User Responsibility</h2>
          <p>
            You are responsible for verifying generated HTML, ARIA patterns, contrast tokens, and
            accessibility statements in your target environments with real assistive technologies
            and qualified legal/accessibility counsel where required.
          </p>
        </section>
      </article>
    </div>
  );
}
