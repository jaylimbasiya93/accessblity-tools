import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Code2,
  FileText,
  Image as ImageIcon,
  Keyboard,
  Lock,
  Palette,
  ShieldCheck,
  Smartphone,
  Terminal,
  Type,
} from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { POPULAR_TOOLS } from "@/data/tools";
import { GUIDES } from "@/data/guides";
import { ToolCard } from "@/components/common/ToolCard";
import { HeroSearch } from "@/components/homepage/HeroSearch";
import { FaqAccordion } from "@/components/common/FaqAccordion";
import { AdSlot } from "@/components/common/AdSlot";
import { SITE_CONFIG, absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: `${SITE_CONFIG.name} — Make Every Digital Experience Accessible`,
  description: SITE_CONFIG.description,
  alternates: { canonical: absoluteUrl("/") },
};

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  Palette,
  Image: ImageIcon,
  Code2,
  Terminal,
  Type,
  Keyboard,
  ShieldCheck,
  FileText,
  Smartphone,
  ClipboardList,
};

const HOME_FAQS = [
  {
    question: "Are all 126 accessibility tools really free and without account signup?",
    answer:
      "Yes. Every color checker, HTML/ARIA analyzer, component generator, readability calculator, PDF inspector, and WCAG 2.2 checklist is free with no login or paywall.",
  },
  {
    question: "Are my HTML snippets, images, or PDFs uploaded to your servers?",
    answer:
      "No. Your files and content are processed locally in your browser using client-side APIs (DOMParser, HTML5 Canvas, PDF.js, and axe-core). Nothing is sent to a remote backend.",
  },
  {
    question: "Do automated accessibility tools guarantee WCAG 2.2 compliance?",
    answer:
      "No. Automated checks catch roughly 30–40% of issues such as missing alt text, broken ARIA IDs, or insufficient color contrast. Keyboard testing, screen reader evaluation, and human review remain essential.",
  },
  {
    question: "Why can't I enter an external website URL to scrape it automatically?",
    answer:
      "Because AccessMate runs 100% locally in your browser with no backend proxy, browser Same-Origin (CORS) rules prevent scraping third-party sites. Paste HTML markup or upload exported .html/.pdf files instead.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Section 2: Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/70 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>100% Browser-Local · WCAG 2.2 Reference · 126 Free Tools</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl">
            Make Every Digital Experience Accessible
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Free professional accessibility tools for developers, designers and businesses. Test,
            improve and build more inclusive digital experiences.
          </p>

          <HeroSearch />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)]"
            >
              Explore Tools
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/wcag-2-2-guide"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              Explore WCAG Guidelines
            </Link>
          </div>
        </div>
      </section>

      {/* Section 3: Popular Tools + Sidebar */}
      <section aria-labelledby="popular-tools-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <div>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="popular-tools-heading" className="text-2xl font-bold tracking-tight text-[var(--text)]">
                  Popular Accessibility Tools
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Start immediately with our most widely used browser-local testers and generators.
                </p>
              </div>
              <Link href="/tools" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
                View all 126 tools
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {POPULAR_TOOLS.slice(0, 9).map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24">
            <AdSlot placement="home-sidebar" variant="sidebar" />
          </div>
        </div>
      </section>

      {/* Section 4: Browse Categories */}
      <section
        aria-labelledby="categories-heading"
        className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="categories-heading" className="text-2xl font-bold tracking-tight text-[var(--text)]">
                Browse by Category
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                10 specialized tool suites covering every layer of WCAG 2.2 accessibility.
              </p>
            </div>
            <Link href="/categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
              Explore all categories
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const Icon = ICON_MAP[cat.iconName] ?? ShieldCheck;
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="surface-card group flex flex-col justify-between p-5 transition-all hover:border-[var(--accent)]/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-5 w-5" aria-hidden={true} />
                      </span>
                      <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                        {cat.accentLabel}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Why Use Our Toolkit */}
      <section aria-labelledby="why-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 id="why-heading" className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Why Use AccessMate?
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Built for real engineering, design, and QA workflows—without tracking, logins, or inflated claims.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Free Professional Tools",
              desc: "All 126 tools, generators, and checklists are free with zero paywalls or usage limits.",
            },
            {
              title: "Browser-Based Processing",
              desc: "HTML parsing, contrast math, Canvas CVD filters, and PDF.js analysis execute right in your browser.",
            },
            {
              title: "No Account Required",
              desc: "Open any tool and start inspecting immediately—save projects and favorites locally.",
            },
            {
              title: "Privacy-First Architecture",
              desc: "Your HTML markup, images, and PDF documents are never uploaded to external servers.",
            },
            {
              title: "Developer-Friendly",
              desc: "Inspect computed accessible names, copy WAI-ARIA APG patterns, and export CSV/JSON/HTML/ZIP reports.",
            },
            {
              title: "WCAG 2.2 Focused",
              desc: "Grounded in WCAG 2.2 with honest distinctions between automated checks and manual evaluation.",
            },
          ].map((item) => (
            <div key={item.title} className="surface-card p-5">
              <CheckCircle2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{item.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Accessibility Guides */}
      <section
        aria-labelledby="guides-heading"
        className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="guides-heading" className="text-2xl font-bold tracking-tight text-[var(--text)]">
                Accessibility Learning Center
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Practical guides on WCAG 2.2, semantic HTML, ARIA, keyboard UX, and PDF accessibility.
              </p>
            </div>
            <Link href="/guides" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
              Browse all 30 guides
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.slice(0, 6).map((guide) => (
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
                  <h3 className="mt-2.5 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-muted)]">{guide.summary}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Read guide
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: FAQ */}
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <FaqAccordion items={HOME_FAQS} />
      </div>
    </div>
  );
}
