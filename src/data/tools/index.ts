import type { CategorySlug, ToolDefinition } from "@/types/tools";
import { COLOR_TOOLS } from "./color-tools";
import { IMAGE_TOOLS } from "./image-tools";
import { HTML_TOOLS } from "./html-tools";
import { ARIA_DEV_TOOLS } from "./aria-dev-tools";
import { TYPOGRAPHY_TOOLS } from "./typography-tools";
import { KEYBOARD_TOOLS } from "./keyboard-tools";
import { WCAG_TOOLS } from "./wcag-tools";
import { DOCUMENT_TOOLS } from "./document-tools";
import { MOBILE_TOOLS } from "./mobile-tools";
import { REPORTING_TOOLS } from "./reporting-tools";

export const TOOLS: ToolDefinition[] = [
  ...COLOR_TOOLS,
  ...IMAGE_TOOLS,
  ...HTML_TOOLS,
  ...ARIA_DEV_TOOLS,
  ...TYPOGRAPHY_TOOLS,
  ...KEYBOARD_TOOLS,
  ...WCAG_TOOLS,
  ...DOCUMENT_TOOLS,
  ...MOBILE_TOOLS,
  ...REPORTING_TOOLS,
];

export const TOOL_MAP: Record<string, ToolDefinition> = Object.fromEntries(
  TOOLS.map((tool) => [tool.slug, tool])
);

export const POPULAR_TOOLS: ToolDefinition[] = TOOLS.filter((t) => t.popular);

export function getToolsByCategory(category: CategorySlug): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  const explicit = tool.relatedSlugs
    .map((slug) => TOOL_MAP[slug])
    .filter((t): t is ToolDefinition => Boolean(t));
  if (explicit.length >= 4) return explicit.slice(0, 6);
  const sameCategory = TOOLS.filter(
    (t) =>
      t.category === tool.category &&
      t.slug !== tool.slug &&
      !explicit.some((e) => e.slug === t.slug)
  );
  return [...explicit, ...sameCategory].slice(0, 6);
}

export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.keywords.some((kw) => kw.toLowerCase().includes(q)) ||
      t.wcagCriteria.some((wc) => wc.toLowerCase().includes(q))
  );
}
