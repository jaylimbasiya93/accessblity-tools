import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { WCAG_CRITERIA } from "@/data/wcag-criteria";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { AdSlot } from "@/components/common/AdSlot";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "WCAG 2.2 Guide — Principles, Conformance Levels & Success Criteria",
  description:
    "Comprehensive WCAG 2.2 developer and designer guide covering Perceivable, Operable, Understandable, and Robust criteria, Level A/AA/AAA differences, and testing methods.",
  alternates: { canonical: absoluteUrl("/wcag-2-2-guide") },
};

export default function WcagGuidePage() {
  const new22 = WCAG_CRITERIA.filter((c) => c.since === "2.2");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "WCAG 2.2 Guide" }]} />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
          WCAG 2.2 Reference &amp; Implementation Guide
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          Web Content Accessibility Guidelines (WCAG) 2.2 is the W3C Recommendation defining how
          to make web content more accessible to people with visual, auditory, motor, and
          cognitive disabilities.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/tools/wcag-success-criteria-explorer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Open Interactive Criteria Explorer
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/accessibility-checklist"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--text)]"
          >
            Open WCAG 2.2 Checklist
          </Link>
        </div>
      </header>

      <section className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "1. Perceivable",
            desc: "Text alternatives, captions, semantic structure, contrast, and text spacing.",
          },
          {
            title: "2. Operable",
            desc: "Keyboard access, no traps, focus visibility, bypass blocks, and target size.",
          },
          {
            title: "3. Understandable",
            desc: "Page language, consistent navigation, error labels, and accessible login.",
          },
          {
            title: "4. Robust",
            desc: "Valid programmatic name, role, value, and ARIA status announcements.",
          },
        ].map((p) => (
          <div key={p.title} className="surface-card p-5">
            <h2 className="text-base font-semibold text-[var(--text)]">{p.title}</h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">{p.desc}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
        <div>
          <section className="mb-12">
            <h2 className="mb-4 text-2xl font-bold text-[var(--text)]">
              What&apos;s New in WCAG 2.2 ({new22.length} Criteria)
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {new22.map((c) => (
                <article key={c.id} className="surface-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent)]">
                      {c.number} · Level {c.level}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">{c.principle}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[var(--text)]">{c.title}</h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{c.summary}</p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    <strong>How to test:</strong> {c.howToTest}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="surface-subtle p-6">
            <h2 className="text-lg font-semibold text-[var(--text)]">Official W3C References</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--accent)]">
              <li>
                <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  W3C WCAG 2.2 Specification <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://www.w3.org/WAI/WCAG22/quickref/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  How to Meet WCAG 2.2 Quick Reference <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://www.w3.org/WAI/ARIA/apg/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                  WAI-ARIA Authoring Practices Guide (APG) <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <AdSlot placement="wcag-guide-sidebar" variant="sidebar" />
        </aside>
      </div>
    </div>
  );
}
