import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { GUIDES } from "@/data/guides";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { AdSlot } from "@/components/common/AdSlot";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Accessibility Guides — 30 Practical WCAG 2.2 Tutorials",
  description:
    "Read 30 practical guides covering WCAG 2.2, color contrast, alt text, semantic HTML, ARIA attributes, keyboard navigation, PDF accessibility, and mobile reflow.",
  alternates: { canonical: absoluteUrl("/guides") },
};

export default function GuidesIndexPage() {
  const categories = Array.from(new Set(GUIDES.map((g) => g.category)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Accessibility Guides" }]} />
      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Accessibility Guides &amp; Learning Center
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          30 people-first technical guides explaining WCAG 2.2 criteria, accessible markup patterns,
          and honest testing practices.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="space-y-12">
          {categories.map((cat) => (
            <section key={cat} aria-labelledby={`cat-${cat}`}>
              <h2 id={`cat-${cat}`} className="mb-5 text-xl font-bold text-[var(--text)]">
                {cat}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {GUIDES.filter((g) => g.category === cat).map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/guides/${guide.slug}`}
                    className="surface-card group flex flex-col justify-between p-5 hover:border-[var(--accent)]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span className="font-medium text-[var(--violet)]">{guide.category}</span>
                        <span>{guide.readingTimeMinutes} min read</span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                        {guide.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--text-muted)]">{guide.summary}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Read article
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <AdSlot placement="guides-index-sidebar" variant="sidebar" />
        </aside>
      </div>
    </div>
  );
}
