import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolDirectoryClient } from "@/components/tools/ToolDirectoryClient";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "All 126 Accessibility Tools — Browser-Local WCAG 2.2 Toolkit",
  description:
    "Browse and search all 126 free accessibility tools across color contrast, HTML semantics, ARIA, image alt text, typography, keyboard navigation, PDFs, mobile, and WCAG 2.2 compliance.",
  alternates: { canonical: absoluteUrl("/tools") },
};

export default function AllToolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "All Tools" }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          All Accessibility Tools
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Explore 126 free, browser-local accessibility tools organized across 10 specialized
          categories. Search by tool name, WCAG criterion, or save your favorites locally.
        </p>
      </header>
      <ToolDirectoryClient />
    </div>
  );
}
