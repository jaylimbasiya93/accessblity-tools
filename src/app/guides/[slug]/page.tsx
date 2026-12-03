import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { GUIDES, GUIDE_MAP, getGuidesBySlugs } from "@/data/guides";
import { TOOL_MAP } from "@/data/tools";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolCard } from "@/components/common/ToolCard";
import { FaqAccordion } from "@/components/common/FaqAccordion";
import { AdSlot } from "@/components/common/AdSlot";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = GUIDE_MAP[slug];
  if (!guide) return {};
  const url = absoluteUrl(`/guides/${guide.slug}`);
  return {
    title: guide.seoTitle,
    description: guide.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: guide.seoTitle,
      description: guide.metaDescription,
      url,
      siteName: SITE_CONFIG.name,
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = GUIDE_MAP[slug];
  if (!guide) notFound();

  const relatedTools = guide.relatedToolSlugs
    .map((s) => TOOL_MAP[s])
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const relatedGuides = getGuidesBySlugs(guide.relatedGuideSlugs);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.metaDescription,
    dateModified: guide.updatedAt,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Guides", href: "/guides" },
          { label: guide.title },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_300px] lg:items-start">
        <article className="space-y-10">
        <header className="border-b border-[var(--border)] pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
            <span className="rounded-full bg-[var(--violet-soft)] px-3 py-1 font-semibold text-[var(--violet)]">
              {guide.category}
            </span>
            <span>{guide.readingTimeMinutes} min read</span>
            <span>Updated {guide.updatedAt}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {guide.summary}
          </p>
        </header>

        <section className="surface-subtle p-6">
          <h2 className="text-base font-semibold text-[var(--text)]">Key Takeaways</h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
            {guide.keyTakeaways.map((kt) => (
              <li key={kt} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{kt}</span>
              </li>
            ))}
          </ul>
        </section>

        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-base leading-relaxed text-[var(--text-secondary)]">
                {p}
              </p>
            ))}
            {section.bulletPoints && (
              <ul className="list-disc space-y-1.5 pl-6 text-sm text-[var(--text-secondary)]">
                {section.bulletPoints.map((bp) => (
                  <li key={bp}>{bp}</li>
                ))}
              </ul>
            )}
            {section.codeExample && (
              <div className="surface-card p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {section.codeExample.label}
                </p>
                <div className={`grid gap-4 ${section.codeExample.bad ? "md:grid-cols-2" : ""}`}>
                  {section.codeExample.bad && (
                    <div>
                      <span className="mb-1 block text-xs font-semibold text-[var(--danger)]">
                        Avoid
                      </span>
                      <pre className="overflow-x-auto rounded-lg bg-[var(--danger-soft)]/40 p-3 text-xs">
                        <code>{section.codeExample.bad}</code>
                      </pre>
                    </div>
                  )}
                  <div>
                    <span className="mb-1 block text-xs font-semibold text-[var(--success)]">
                      Recommended Pattern
                    </span>
                    <pre className="overflow-x-auto rounded-lg bg-[var(--success-soft)]/40 p-3 text-xs">
                      <code>{section.codeExample.good}</code>
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </section>
        ))}

        {guide.faqs.length > 0 && <FaqAccordion items={guide.faqs} />}

        {relatedTools.length > 0 && (
          <section className="border-t border-[var(--border)] pt-8">
            <h2 className="mb-5 text-xl font-bold text-[var(--text)]">
              Interactive Tools for This Guide
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedTools.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        )}

        {relatedGuides.length > 0 && (
          <section className="border-t border-[var(--border)] pt-8">
            <h2 className="mb-4 text-lg font-bold text-[var(--text)]">Continue Reading</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedGuides.map((rg) => (
                <Link
                  key={rg.slug}
                  href={`/guides/${rg.slug}`}
                  className="surface-card p-4 hover:border-[var(--accent)]/50"
                >
                  <p className="font-semibold text-[var(--text)]">{rg.title}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{rg.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <aside className="space-y-6 lg:sticky lg:top-24">
        <AdSlot placement={`guide-sidebar-${guide.slug}`} variant="sidebar" />
      </aside>
      </div>
    </div>
  );
}
