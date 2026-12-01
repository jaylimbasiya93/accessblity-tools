"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { getFavorites, recordRecentTool, toggleFavoriteSlug } from "@/lib/storage/local-store";
import { PrivacyNotice } from "@/components/common/PrivacyNotice";

function EngineSkeleton() {
  return (
    <div className="space-y-4 py-6" aria-busy="true" aria-label="Loading tool workspace">
      <div className="h-10 w-2/3 animate-pulse rounded-lg bg-[var(--bg-muted)]" />
      <div className="h-44 w-full animate-pulse rounded-xl bg-[var(--bg-muted)]" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-20 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
        <div className="h-20 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
      </div>
    </div>
  );
}

const ColorToolsEngine = dynamic(
  () => import("./engines/ColorToolsEngine").then((m) => m.ColorToolsEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const ImageToolsEngine = dynamic(
  () => import("./engines/ImageToolsEngine").then((m) => m.ImageToolsEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const HtmlAriaEngine = dynamic(
  () => import("./engines/HtmlAriaEngine").then((m) => m.HtmlAriaEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const ComponentGeneratorEngine = dynamic(
  () => import("./engines/ComponentGeneratorEngine").then((m) => m.ComponentGeneratorEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const TypographyEngine = dynamic(
  () => import("./engines/TypographyEngine").then((m) => m.TypographyEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const KeyboardMobileEngine = dynamic(
  () => import("./engines/KeyboardMobileEngine").then((m) => m.KeyboardMobileEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const PdfDocumentEngine = dynamic(
  () => import("./engines/PdfDocumentEngine").then((m) => m.PdfDocumentEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

const WcagReportingEngine = dynamic(
  () => import("./engines/WcagReportingEngine").then((m) => m.WcagReportingEngine),
  { loading: () => <EngineSkeleton />, ssr: false }
);

export function ToolWorkspace({ tool }: { tool: ToolDefinition }) {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
    recordRecentTool(tool.slug);
  }, [tool.slug]);

  const isFav = favorites.includes(tool.slug);

  const renderEngine = () => {
    switch (tool.engine) {
      case "color-contrast":
      case "color-palette":
      case "color-blindness":
      case "gradient-contrast":
      case "focus-contrast":
        return <ColorToolsEngine tool={tool} />;
      case "image-alt":
      case "alt-assistant":
      case "image-inspector":
      case "svg-inspector":
      case "image-report":
        return <ImageToolsEngine tool={tool} />;
      case "html-analyzer":
      case "aria-analyzer":
      case "aria-live":
      case "accessible-name":
      case "focus-order":
        return <HtmlAriaEngine tool={tool} />;
      case "component-generator":
        return <ComponentGeneratorEngine tool={tool} />;
      case "typography-readability":
      case "typography-simulator":
      case "font-comparison":
        return <TypographyEngine tool={tool} />;
      case "keyboard-tester":
      case "focus-indicator":
      case "shortcut-tester":
      case "keyboard-guide":
      case "mobile-viewport":
      case "touch-target":
      case "mobile-checklist":
        return <KeyboardMobileEngine tool={tool} />;
      case "pdf-inspector":
      case "document-outline":
      case "document-checklist":
        return <PdfDocumentEngine tool={tool} />;
      default:
        return <WcagReportingEngine tool={tool} />;
    }
  };

  return (
    <section aria-label={`${tool.name} interactive workspace`} className="surface-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <PrivacyNotice compact />
        <button
          type="button"
          onClick={() => setFavorites(toggleFavoriteSlug(tool.slug))}
          aria-pressed={isFav}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            isFav
              ? "border-[var(--warning)]/40 bg-[var(--warning-soft)] text-[var(--warning)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${isFav ? "fill-[var(--warning)]" : ""}`} aria-hidden="true" />
          {isFav ? "Saved to Favorites" : "Save Tool"}
        </button>
      </div>

      {renderEngine()}
    </section>
  );
}
