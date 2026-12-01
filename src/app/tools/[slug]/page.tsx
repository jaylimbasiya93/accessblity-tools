import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, Layers } from "lucide-react";
import { TOOLS, TOOL_MAP, getRelatedTools } from "@/data/tools";
import { CATEGORY_MAP } from "@/data/categories";
import { getGuidesBySlugs } from "@/data/guides";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { ToolCard } from "@/components/common/ToolCard";
import { FaqAccordion } from "@/components/common/FaqAccordion";
import { AdSlot } from "@/components/common/AdSlot";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOL_MAP[slug];
  if (!tool) return {};
  const url = absoluteUrl(`/tools/${tool.slug}`);
  return {
    title: tool.seoTitle,
    description: tool.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: tool.seoTitle,
      description: tool.metaDescription,
      url,
      type: "website",
      siteName: SITE_CONFIG.name,
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.metaDescription,
    },
  };
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_MAP[slug];
  if (!tool) notFound();

  const category = CATEGORY_MAP[tool.category];
  const relatedTools = getRelatedTools(tool);
  const relatedGuides = getGuidesBySlugs(tool.guideSlugs);

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    url: absoluteUrl(`/tools/${tool.slug}`),
    description: tool.metaDescription,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Tools", href: "/tools" },
          ...(category ? [{ label: category.shortName, href: `/categories/${category.slug}` }] : []),
          { label: tool.name },
        ]}
      />

      {/* 1. Tool Introduction */}
      <header className="mb-8 max-w-4xl">
        {category && (
          <Link
            href={`/categories/${category.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {category.name}
          </Link>
        )}
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
          {tool.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {tool.introduction}
        </p>
      </header>

      {/* Interactive Tool Workspace */}
      <ToolWorkspace tool={tool} />

      {/* AdSlot placed strictly below the working tool interface */}
      <div className="my-10">
        <AdSlot placement={`tool-below-workspace-${tool.slug}`} />
      </div>

      {/* Explanatory & Educational Content */}
      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {/* 2. What It Does & 3. Who Should Use */}
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="surface-card p-5">
              <h2 className="text-lg font-semibold text-[var(--text)]">What This Tool Does</h2>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                {tool.whatItDoes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card p-5">
              <h2 className="text-lg font-semibold text-[var(--text)]">Who Should Use It</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                {tool.whoShouldUse.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. How to Use */}
          <section className="surface-subtle p-6">
            <h2 className="text-lg font-semibold text-[var(--text)]">How to Use {tool.name}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
              {tool.howToUse.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {/* 5. Detailed Explanation & 7. Technical Methodology */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-[var(--text)]">
              Accessibility Principles &amp; Technical Methodology
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {tool.detailedExplanation}
            </p>
            <div className="surface-card p-5">
              <h3 className="text-sm font-semibold text-[var(--text)]">Technical Methodology</h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{tool.methodology}</p>
              {tool.limitations && (
                <p className="mt-3 rounded-lg bg-[var(--warning-soft)]/50 px-3 py-2 text-xs text-[var(--text-secondary)]">
                  <strong>Scope &amp; Limitations:</strong> {tool.limitations}
                </p>
              )}
            </div>
          </section>

          {/* 6. Examples */}
          {tool.examples.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-[var(--text)]">Practical Examples</h2>
              {tool.examples.map((ex) => (
                <article key={ex.title} className="surface-card p-5">
                  <h3 className="text-base font-semibold text-[var(--text)]">{ex.title}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{ex.description}</p>
                  {(ex.beforeCode || ex.afterCode) && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {ex.beforeCode && (
                        <div>
                          <span className="mb-1 block text-xs font-semibold text-[var(--danger)]">
                            Avoid
                          </span>
                          <pre className="overflow-x-auto rounded-lg bg-[var(--danger-soft)]/40 p-3 text-xs">
                            <code>{ex.beforeCode}</code>
                          </pre>
                        </div>
                      )}
                      {ex.afterCode && (
                        <div>
                          <span className="mb-1 block text-xs font-semibold text-[var(--success)]">
                            Recommended
                          </span>
                          <pre className="overflow-x-auto rounded-lg bg-[var(--success-soft)]/40 p-3 text-xs">
                            <code>{ex.afterCode}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </section>
          )}

          {/* 8. WCAG Criteria & 9. Common Mistakes */}
          <section className="grid gap-6 sm:grid-cols-2">
            <div className="surface-card p-5">
              <h2 className="text-base font-semibold text-[var(--text)]">Relevant WCAG 2.2 Criteria</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {tool.wcagCriteria.map((sc) => (
                  <li
                    key={sc}
                    className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent)]"
                  >
                    {sc}
                  </li>
                ))}
              </ul>
              <Link
                href="/wcag-2-2-guide"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Explore WCAG 2.2 Guide
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="surface-card p-5">
              <h2 className="text-base font-semibold text-[var(--text)]">Common Mistakes to Avoid</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                {tool.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 10. FAQs */}
          <FaqAccordion items={tool.faqs} title={`${tool.name} — FAQs`} />
        </div>

        {/* Desktop Sidebar: Guides & Non-Intrusive Ad Slot */}
        <aside className="space-y-6">
          {relatedGuides.length > 0 && (
            <div className="surface-card p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Recommended Guides
              </h2>
              <ul className="mt-3 space-y-3">
                {relatedGuides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}`}
                      className="group block rounded-lg p-2 hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="flex items-start gap-2 text-sm font-medium text-[var(--text)] group-hover:text-[var(--accent)]">
                        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--violet)]" aria-hidden="true" />
                        <span>{g.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="hidden lg:block">
            <AdSlot placement={`tool-sidebar-${tool.slug}`} variant="sidebar" />
          </div>
        </aside>
      </div>

      {/* 11. Related Tools */}
      <section aria-labelledby="related-tools-heading" className="mt-14 border-t border-[var(--border)] pt-10">
        <h2 id="related-tools-heading" className="mb-6 text-xl font-bold text-[var(--text)]">
          Related Accessibility Tools
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relatedTools.map((rel) => (
            <ToolCard key={rel.slug} tool={rel} />
          ))}
        </div>
      </section>
    </div>
  );
}
