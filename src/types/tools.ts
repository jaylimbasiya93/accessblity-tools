export type CategorySlug =
  | "color-accessibility"
  | "image-accessibility"
  | "html-accessibility"
  | "developer-tools"
  | "typography-accessibility"
  | "keyboard-accessibility"
  | "wcag-compliance"
  | "document-accessibility"
  | "mobile-accessibility"
  | "testing-reporting";

export type ToolEngineType =
  | "color-contrast"
  | "color-palette"
  | "color-blindness"
  | "gradient-contrast"
  | "focus-contrast"
  | "image-alt"
  | "alt-assistant"
  | "image-inspector"
  | "svg-inspector"
  | "image-report"
  | "html-analyzer"
  | "aria-analyzer"
  | "aria-live"
  | "accessible-name"
  | "focus-order"
  | "component-generator"
  | "typography-readability"
  | "typography-simulator"
  | "font-comparison"
  | "keyboard-tester"
  | "focus-indicator"
  | "shortcut-tester"
  | "keyboard-guide"
  | "wcag-checklist"
  | "wcag-explorer"
  | "scorecard"
  | "issue-prioritizer"
  | "statement-generator"
  | "remediation-planner"
  | "pdf-inspector"
  | "document-outline"
  | "document-checklist"
  | "mobile-viewport"
  | "touch-target"
  | "mobile-checklist"
  | "audit-report-builder"
  | "issue-tracker"
  | "testing-notes"
  | "report-exporter";

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolExample {
  title: string;
  description: string;
  beforeCode?: string;
  afterCode?: string;
  inputSample?: string;
}

export interface ToolDefinition {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  category: CategorySlug;
  engine: ToolEngineType;
  mode: string;
  popular?: boolean;
  seoTitle: string;
  metaDescription: string;
  tagline: string;
  introduction: string;
  whatItDoes: string[];
  whoShouldUse: string[];
  howToUse: string[];
  detailedExplanation: string;
  methodology: string;
  limitations?: string;
  wcagCriteria: string[];
  commonMistakes: string[];
  examples: ToolExample[];
  faqs: ToolFAQ[];
  relatedSlugs: string[];
  guideSlugs: string[];
  keywords: string[];
}

export interface CategoryDefinition {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  metaDescription: string;
  iconName: string;
  accentLabel: string;
  overview: string;
  wcagFocus: string[];
  guideSlugs: string[];
}
