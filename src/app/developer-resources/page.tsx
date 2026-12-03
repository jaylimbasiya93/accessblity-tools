import type { Metadata } from "next";
import Link from "next/link";
import { TOOL_MAP } from "@/data/tools";
import { GUIDES } from "@/data/guides";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolCard } from "@/components/common/ToolCard";
import { AdSlot } from "@/components/common/AdSlot";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Developer Accessibility Resources — ARIA Patterns, Tools & Guides",
  description:
    "Curated accessibility tools, WAI-ARIA APG component generators, AccName inspectors, and engineering guides for frontend and full-stack developers.",
  alternates: { canonical: absoluteUrl("/developer-resources") },
};

const DEV_SLUGS = [
  "html-accessibility-checker",
  "aria-attribute-checker",
  "accessible-name-checker",
  "aria-live-region-tester",
  "focus-order-visualizer",
  "accessible-modal-generator",
  "accessible-tabs-generator",
  "accessible-form-generator",
  "skip-link-generator",
];

export default function DeveloperResourcesPage() {
  const devTools = DEV_SLUGS.map((s) => TOOL_MAP[s]).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Developer Resources" }]} />
      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Developer Accessibility Resources
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Build inclusive components faster using semantic HTML validators, ARIA checkers,
          accessible widget generators, and CI testing guides.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
        <div>
          <section className="mb-12">
            <h2 className="mb-5 text-xl font-bold text-[var(--text)]">
              Essential Engineering Tools
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {devTools.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>

          <section className="border-t border-[var(--border)] pt-10">
            <h2 className="mb-5 text-xl font-bold text-[var(--text)]">Engineering Guides</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {GUIDES.filter((g) =>
                ["HTML & Semantics", "ARIA & Engineering", "Keyboard & Focus"].includes(g.category)
              ).map((g) => (
                <Link
                  key={g.slug}
                  href={`/guides/${g.slug}`}
                  className="surface-card p-5 hover:border-[var(--accent)]/50"
                >
                  <span className="text-xs font-medium text-[var(--violet)]">{g.category}</span>
                  <h3 className="mt-1.5 font-semibold text-[var(--text)]">{g.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{g.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <AdSlot placement="developer-resources-sidebar" variant="sidebar" />
        </aside>
      </div>
    </div>
  );
}
