import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { PrivacyNotice } from "@/components/common/PrivacyNotice";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy — Browser-Local Architecture",
  description:
    "Read AccessMate's transparent Privacy Policy explaining local in-browser processing, localStorage usage, and how optional advertising cookies work.",
  alternates: { canonical: absoluteUrl("/privacy-policy") },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
      <article className="space-y-6 text-sm leading-relaxed text-[var(--text-secondary)]">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">Privacy Policy</h1>
        <p className="text-xs text-[var(--text-muted)]">Last updated: December 2026</p>

        <PrivacyNotice />

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">1. Local Browser Processing</h2>
          <p>
            All accessibility tools on {SITE_CONFIG.name} run client-side inside your web browser.
            HTML markup, CSS values, uploaded images, and PDF files are processed solely in browser
            memory using JavaScript APIs (such as DOMParser, HTML5 Canvas, axe-core, and PDF.js).
            We do not upload, transmit, or store your tested files or snippets on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">2. Local Storage &amp; Preferences</h2>
          <p>
            Certain features—including dark/light theme selection, Favorite tools, Recently Used
            tools, WCAG checklist progress, Issue Tracker entries, and Testing Notes—save state in
            your browser&apos;s <code>localStorage</code> so your work stays available across page
            reloads. You can clear this data anytime through your browser settings or each
            tool&apos;s Reset button.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">3. No User Accounts or File Analytics</h2>
          <p>
            AccessMate requires no registration or login. We never inject user-uploaded HTML, text,
            images, or PDF contents into analytics or crash telemetry.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">4. Advertising &amp; Third-Party Services</h2>
          <p>
            When third-party advertising (such as Google AdSense) is enabled in designated reserved
            slots outside tool workspaces, those providers may use standard advertising cookies or
            consent signals in accordance with applicable privacy regulations and their own privacy
            policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--text)]">5. Contact</h2>
          <p>
            For privacy questions, contact{" "}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="text-[var(--accent)] underline">
              {SITE_CONFIG.contactEmail}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
