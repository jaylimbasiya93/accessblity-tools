import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { PrivacyNotice } from "@/components/common/PrivacyNotice";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "About AccessMate — Browser-Local Accessibility Toolkit",
  description:
    "Learn about AccessMate's mission on accessmate.site: making professional-grade WCAG 2.2 accessibility tools free, transparent, and privacy-first for everyone.",
  alternates: { canonical: absoluteUrl("/about") },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "About Us" }]} />
      <article className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">About AccessMate</h1>
        <p className="text-base leading-relaxed text-[var(--text-secondary)]">
          AccessMate (accessmate.site) is an independent, free online accessibility toolkit built
          for developers, designers, content creators, students, agencies, and businesses who want
          practical, transparent tools grounded in W3C WCAG 2.2.
        </p>
        <PrivacyNotice />
        <h2 className="text-xl font-semibold text-[var(--text)]">Our Core Principles</h2>
        <ul className="list-disc space-y-2 pl-6 text-sm text-[var(--text-secondary)]">
          <li>
            <strong>Privacy by design:</strong> All HTML inspections, color math, image previews,
            and PDF.js checks run directly inside your browser without uploading your files.
          </li>
          <li>
            <strong>Technical honesty:</strong> We explicitly separate automated checks from
            assisted checks and manual human evaluation—never claiming that automated scores
            guarantee legal or WCAG compliance.
          </li>
          <li>
            <strong>Zero paywalls:</strong> All 126 tools and 30 educational guides are open and
            available without accounts or subscriptions.
          </li>
        </ul>
        <p className="text-sm text-[var(--text-secondary)]">
          Explore the full <Link href="/tools" className="text-[var(--accent)] underline">tool directory</Link> or
          read our <Link href="/guides" className="text-[var(--accent)] underline">accessibility guides</Link>.
        </p>
      </article>
    </div>
  );
}
