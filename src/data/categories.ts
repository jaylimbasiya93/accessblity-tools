import type { CategoryDefinition } from "@/types/tools";

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: "color-accessibility",
    name: "Color Contrast & Color Accessibility",
    shortName: "Color Contrast",
    description:
      "WCAG 2.2 contrast ratio calculators, AA/AAA text checkers, color blindness simulators, focus ring contrast, and accessible palette generators.",
    seoTitle: "Color Contrast & Color Accessibility Tools | Free WCAG 2.2 Toolkit",
    metaDescription:
      "Test HEX, RGB, and HSL color contrast against WCAG 2.2 AA and AAA ratios, simulate color vision deficiencies, and export accessible palettes locally.",
    iconName: "Palette",
    accentLabel: "18 Tools",
    overview:
      "Color contrast and non-color visual cues ensure people with low vision, color vision deficiency, or challenging viewing environments can read text and perceive interactive controls.",
    wcagFocus: ["1.4.3 Contrast (Minimum)", "1.4.6 Contrast (Enhanced)", "1.4.11 Non-text Contrast", "1.4.1 Use of Color", "2.4.11 Focus Appearance"],
    guideSlugs: ["color-contrast-requirements", "color-blindness-and-ui-design", "wcag-22-aa"],
  },
  {
    slug: "image-accessibility",
    name: "Image Accessibility Tools",
    shortName: "Image & SVG",
    description:
      "Alt text checkers, guided alt text writing assistant, decorative image evaluators, dimension & SVG title/description inspectors.",
    seoTitle: "Image & SVG Accessibility Tools | Alt Text & Inspector Toolkit",
    metaDescription:
      "Inspect image alt attributes, evaluate decorative vs informative images, audit inline SVGs for title and desc tags, and export image accessibility reports.",
    iconName: "Image",
    accentLabel: "10 Tools",
    overview:
      "Meaningful images require concise, context-appropriate text alternatives, while purely decorative images should be hidden from assistive technologies using empty alt attributes (alt=\"\") or aria-hidden.",
    wcagFocus: ["1.1.1 Non-text Content", "1.4.5 Images of Text"],
    guideSlugs: ["how-to-write-alt-text", "svg-accessibility-best-practices", "decorative-vs-informative-images"],
  },
  {
    slug: "html-accessibility",
    name: "HTML Accessibility Tools",
    shortName: "HTML Structure",
    description:
      "Client-side HTML DOM analyzers for headings, landmarks, forms, labels, tables, links, buttons, duplicate IDs, language attributes, and iframes.",
    seoTitle: "HTML Accessibility Checkers & Semantic Validators | Local DOM Analysis",
    metaDescription:
      "Analyze HTML markup locally in your browser for semantic structure, H1-H6 heading hierarchy, form label associations, landmarks, tables, and duplicate IDs.",
    iconName: "Code2",
    accentLabel: "18 Tools",
    overview:
      "Semantic HTML is the foundation of web accessibility. Native elements carry built-in roles, states, and keyboard behaviors that assistive technologies rely on.",
    wcagFocus: ["1.3.1 Info and Relationships", "2.4.1 Bypass Blocks", "2.4.4 Link Purpose", "3.1.1 Language of Page", "4.1.2 Name, Role, Value"],
    guideSlugs: ["accessible-html", "heading-hierarchy-and-landmarks", "accessible-forms-and-labels"],
  },
  {
    slug: "developer-tools",
    name: "ARIA & Developer Tools",
    shortName: "ARIA & Dev",
    description:
      "ARIA role and attribute validators, accessible name computation, live region playground, focus order visualizer, and accessible component generators.",
    seoTitle: "ARIA Validators & Accessible Component Generators | Developer Toolkit",
    metaDescription:
      "Validate ARIA roles and attributes, inspect computed accessible names, test ARIA live regions, visualize focus order, and generate APG-aligned HTML/ARIA components.",
    iconName: "Terminal",
    accentLabel: "20 Tools",
    overview:
      "WAI-ARIA bridges semantic gaps for custom widgets when native HTML alone cannot express state or structure—provided roles, properties, and keyboard patterns follow the ARIA Authoring Practices Guide.",
    wcagFocus: ["4.1.2 Name, Role, Value", "4.1.3 Status Messages", "2.1.1 Keyboard", "2.4.3 Focus Order"],
    guideSlugs: ["aria-attributes-explained", "accessible-name-computation", "aria-live-regions-guide"],
  },
  {
    slug: "typography-accessibility",
    name: "Typography & Reading Accessibility",
    shortName: "Typography",
    description:
      "Flesch readability calculators, WCAG 1.4.12 text spacing simulator, line height, font size, dyslexia-friendly font previews, and plain language analysis.",
    seoTitle: "Typography & Readability Accessibility Tools | WCAG 1.4.12 Toolkit",
    metaDescription:
      "Test WCAG 1.4.12 text spacing overrides, calculate Flesch Reading Ease and grade levels, compare readable typefaces, and test line height and paragraph measure.",
    iconName: "Type",
    accentLabel: "14 Tools",
    overview:
      "Readable typography and clear plain-language writing reduce cognitive load and prevent text clipping when users adjust spacing, zoom, or font preferences.",
    wcagFocus: ["1.4.12 Text Spacing", "1.4.4 Resize Text", "1.4.8 Visual Presentation", "3.1.5 Reading Level"],
    guideSlugs: ["wcag-text-spacing-1-4-12", "plain-language-and-readability", "typography-for-low-vision"],
  },
  {
    slug: "keyboard-accessibility",
    name: "Keyboard & Navigation Accessibility",
    shortName: "Keyboard & Focus",
    description:
      "Interactive keyboard sandbox for Tab, Shift+Tab, Enter, Space, and Escape, focus indicator builders, shortcut evaluators, and trap testing guides.",
    seoTitle: "Keyboard & Focus Accessibility Testing Tools | Interactive Sandbox",
    metaDescription:
      "Test keyboard navigation order, build high-contrast focus-visible indicators, inspect key events, check character key shortcuts, and audit modals for keyboard traps.",
    iconName: "Keyboard",
    accentLabel: "10 Tools",
    overview:
      "Every interactive control must be reachable and operable with a keyboard alone, with a clear visible focus indicator and no unexpected keyboard traps.",
    wcagFocus: ["2.1.1 Keyboard", "2.1.2 No Keyboard Trap", "2.1.4 Character Key Shortcuts", "2.4.3 Focus Order", "2.4.7 Focus Visible"],
    guideSlugs: ["keyboard-accessibility", "focus-indicators-wcag-22", "modal-dialog-accessibility"],
  },
  {
    slug: "wcag-compliance",
    name: "WCAG & Compliance Tools",
    shortName: "WCAG & Audits",
    description:
      "Interactive WCAG 2.2 A/AA/AAA checklists with local persistence, success criteria explorer, issue prioritizer, scorecard, and statement generator.",
    seoTitle: "WCAG 2.2 Checklists, Criteria Explorer & Accessibility Statement Generator",
    metaDescription:
      "Track WCAG 2.2 Level A, AA, and AAA evaluations locally, explore success criteria, prioritize remediation tasks, and generate transparent accessibility statements.",
    iconName: "ShieldCheck",
    accentLabel: "12 Tools",
    overview:
      "Structured manual and assisted evaluations against WCAG 2.2 criteria help teams document evidence, prioritize high-impact fixes, and publish honest accessibility statements.",
    wcagFocus: ["WCAG 2.2 Level A", "WCAG 2.2 Level AA", "WCAG 2.2 Level AAA", "Conformance Evaluation"],
    guideSlugs: ["what-is-wcag", "wcag-22-aa", "how-to-conduct-an-accessibility-audit"],
  },
  {
    slug: "document-accessibility",
    name: "PDF & Document Accessibility",
    shortName: "PDF & Docs",
    description:
      "Local PDF.js metadata, text extraction, page structure, and reading order inspectors, plus accessible document table and heading structure tools.",
    seoTitle: "PDF & Document Accessibility Inspection Tools | Browser-Local PDF.js",
    metaDescription:
      "Inspect PDF metadata, extract reading-order text streams, detect scanned image-only PDF pages locally via PDF.js, and audit document heading outlines.",
    iconName: "FileText",
    accentLabel: "8 Tools",
    overview:
      "Documents shared online—PDFs, slide decks, and word processor files—need logical headings, tagged reading order, metadata titles, and text alternatives for embedded visuals.",
    wcagFocus: ["1.3.1 Info and Relationships", "1.3.2 Meaningful Sequence", "2.4.2 Page Titled", "1.1.1 Non-text Content"],
    guideSlugs: ["pdf-accessibility", "creating-accessible-tables", "document-headings-and-bookmarks"],
  },
  {
    slug: "mobile-accessibility",
    name: "Mobile & Responsive Accessibility",
    shortName: "Mobile & Touch",
    description:
      "Touch target size checker (24x24px AA / 44x44px AAA), 320px reflow zoom simulator, mobile text scaling, orientation, and mobile form checklists.",
    seoTitle: "Mobile & Touch Target Accessibility Tools | WCAG 2.5.8 & Reflow",
    metaDescription:
      "Measure touch target sizes against WCAG 2.5.8 (24x24px) and 2.5.5 (44x44px), preview 320px responsive reflow, test mobile text scaling, and audit mobile forms.",
    iconName: "Smartphone",
    accentLabel: "8 Tools",
    overview:
      "Mobile and touch accessibility covers pointer target sizing, spacing, responsive reflow at 320px CSS width without horizontal scrolling, and unrestricted orientation.",
    wcagFocus: ["2.5.8 Target Size (Minimum)", "2.5.5 Target Size (Enhanced)", "1.4.10 Reflow", "1.3.4 Orientation"],
    guideSlugs: ["touch-target-sizing-wcag-22", "responsive-reflow-1-4-10", "mobile-form-usability"],
  },
  {
    slug: "testing-reporting",
    name: "Testing & Reporting Tools",
    shortName: "QA & Reports",
    description:
      "Browser-local audit report builder, accessibility issue tracker, QA testing planner, regression checklist, testing notes manager, and ZIP bundle exporter.",
    seoTitle: "Accessibility Audit Reporting & QA Issue Tracking Tools | Local Storage",
    metaDescription:
      "Build structured accessibility audit reports, track issues locally, manage QA testing notes, plan regression checks, and export HTML, JSON, CSV, or ZIP bundles.",
    iconName: "ClipboardList",
    accentLabel: "8 Tools",
    overview:
      "Consistent QA workflows turn accessibility audits into repeatable engineering processes with clear evidence, remediation owners, and portable reports.",
    wcagFocus: ["WCAG-EM Methodology", "Regression Testing", "Audit Documentation"],
    guideSlugs: ["how-to-conduct-an-accessibility-audit", "writing-accessibility-bug-reports", "accessibility-testing-in-ci"],
  },
];

export const CATEGORY_MAP: Record<string, CategoryDefinition> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c])
);
