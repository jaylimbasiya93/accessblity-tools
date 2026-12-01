import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ToolWorkspace } from "@/components/tools/ToolWorkspace";
import { TOOL_MAP } from "@/data/tools";
import { absoluteUrl } from "@/lib/seo/site-config";

export const metadata: Metadata = {
  title: "Interactive WCAG 2.2 Accessibility Checklist",
  description:
    "Track WCAG 2.2 Level A, AA, and AAA evaluations locally in your browser with Pass/Fail/N/A states, evidence notes, manual testing steps, and JSON export.",
  alternates: { canonical: absoluteUrl("/accessibility-checklist") },
};

export default function AccessibilityChecklistPage() {
  const checklistTool = TOOL_MAP["wcag-22-checklist"]!;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Accessibility Checklist" }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
          Interactive WCAG 2.2 Accessibility Checklist
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Evaluate your website or web app criterion-by-criterion. Progress and evidence notes save
          automatically in your browser&apos;s local storage.
        </p>
      </header>
      <ToolWorkspace tool={checklistTool} />
    </div>
  );
}
