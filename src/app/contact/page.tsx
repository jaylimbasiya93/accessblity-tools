import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Contact Us — AccessMate Feedback & Bug Reports",
  description:
    "Contact the AccessMate team to report an accessibility issue, suggest a new WCAG 2.2 tool, or ask a question about our browser-local toolkit.",
  alternates: { canonical: absoluteUrl("/contact") },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Contact" }]} />
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">Contact Us</h1>
        <p className="text-base text-[var(--text-secondary)]">
          Found an accessibility barrier on AccessMate, spotted a calculation edge case, or want to
          suggest an improvement? We welcome feedback from developers, testers, and assistive
          technology users.
        </p>

        <div className="surface-card p-6">
          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text)]">Direct Email</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Reach us at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="font-medium text-[var(--accent)] underline"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                .
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Note: Because AccessMate operates without a backend database or server-side form
                storage, we do not collect or store contact form submissions on remote servers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
