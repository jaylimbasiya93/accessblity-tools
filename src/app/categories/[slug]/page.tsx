import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { getToolsByCategory } from "@/data/tools";
import { getGuidesBySlugs } from "@/data/guides";
import type { CategorySlug } from "@/types/tools";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolCard } from "@/components/common/ToolCard";
import { AdSlot } from "@/components/common/AdSlot";
import { absoluteUrl } from "@/lib/seo/site-config";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORY_MAP[slug];
  if (!cat) return {};
  return {
    title: cat.seoTitle,
    description: cat.metaDescription,
    alternates: { canonical: absoluteUrl(`/categories/${cat.slug}`) },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = CATEGORY_MAP[slug];
  if (!cat) notFound();

  const tools = getToolsByCategory(cat.slug as CategorySlug);
  const guides = getGuidesBySlugs(cat.guideSlugs);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Categories", href: "/categories" },
          { label: cat.name },
        ]}
      />

      <header className="mb-8 max-w-4xl">
        <span className="inline-block rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          {tools.length} Free Browser-Local Tools
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
          {cat.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {cat.overview}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {cat.wcagFocus.map((wc) => (
            <span
              key={wc}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              {wc}
            </span>
          ))}
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
        <section aria-labelledby="cat-tools-heading">
          <h2 id="cat-tools-heading" className="mb-5 text-xl font-bold text-[var(--text)]">
            Tools in {cat.shortName}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </section>

        <div className="space-y-6 lg:sticky lg:top-24">
          <AdSlot placement={`category-sidebar-${cat.slug}`} variant="sidebar" />
        </div>
      </div>

      {guides.length > 0 && (
        <section aria-labelledby="cat-guides-heading" className="mt-10 border-t border-[var(--border)] pt-10">
          <h2 id="cat-guides-heading" className="mb-5 text-xl font-bold text-[var(--text)]">
            Related Accessibility Guides
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <Link
                key={g.slug}
                href={`/guides/${g.slug}`}
                className="surface-card group p-5 hover:border-[var(--accent)]/50"
              >
                <span className="text-xs font-medium text-[var(--violet)]">{g.category}</span>
                <h3 className="mt-1.5 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                  {g.title}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--text-muted)]">{g.summary}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Read guide ({g.readingTimeMinutes} min)
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
