import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Accessibility Tool Categories — 10 Specialized Suites",
  description:
    "Browse all 10 accessibility tool categories covering color contrast, images, semantic HTML, ARIA, typography, keyboard testing, WCAG 2.2 checklists, PDFs, mobile, and QA reporting.",
  alternates: { canonical: absoluteUrl("/categories") },
};

export default function CategoriesIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Categories" }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Accessibility Tool Categories
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Explore 10 focused tool collections designed for designers, developers, content writers,
          and accessibility specialists.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="surface-card group flex flex-col justify-between p-6 transition-all hover:border-[var(--accent)]/50 hover:shadow-md"
          >
            <div>
              <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
                {cat.accentLabel}
              </span>
              <h2 className="mt-3 text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                {cat.name}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">{cat.description}</p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              Open category
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
