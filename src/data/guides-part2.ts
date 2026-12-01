import type { GuideDefinition } from "@/types/guides";

export const GUIDES_PART_2: GuideDefinition[] = [
  {
    slug: "wcag-text-spacing-1-4-12",
    title: "WCAG 1.4.12 Text Spacing: Testing & Preventing Clipped Layouts",
    seoTitle: "WCAG 1.4.12 Text Spacing Guide — 1.5x Line & 0.12em Letter Rules",
    metaDescription:
      "How to build CSS buttons, cards, and navigation menus that survive WCAG 1.4.12 user text spacing overrides without clipping or overlap.",
    category: "Typography & Reading",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Prevent truncated text and overlapping controls when users apply custom reading spacing stylesheets.",
    keyTakeaways: [
      "Test with line-height >= 1.5, paragraph spacing >= 2em, letter-spacing >= 0.12em, word-spacing >= 0.16em.",
      "Replace fixed px height with min-height and allow flex items to wrap.",
    ],
    sections: [
      {
        heading: "CSS Patterns That Break vs. Scale",
        paragraphs: [
          "Fixed-height pill buttons and single-line overflow:hidden headings collapse when letter-spacing expands by 0.12em. Using min-height and flex-wrap fixes almost every failure.",
        ],
        codeExample: {
          label: "Spacing-Safe Button CSS",
          bad: ".pill { height: 32px; white-space: nowrap; overflow: hidden; }",
          good: ".pill { min-height: 32px; padding: 0.375rem 0.875rem; line-height: 1.5; }",
        },
      },
    ],
    wcagReferences: ["1.4.12 Text Spacing"],
    relatedToolSlugs: ["text-spacing-simulator", "line-height-tester", "letter-spacing-tester"],
    relatedGuideSlugs: ["typography-for-low-vision"],
    faqs: [{ question: "Is ellipsis truncation allowed under 1.4.12?", answer: "Truncating essential text with '...' when spacing increases fails 1.4.12 unless the full text remains accessible." }],
  },
  {
    slug: "plain-language-and-readability",
    title: "Plain Language & Readability: Writing for Cognitive Accessibility",
    seoTitle: "Plain Language Guide — Readability Formulas, Tone & Limitations",
    metaDescription:
      "Write clear, scannable web content for users with cognitive disabilities, dyslexia, and busy readers—plus understanding readability formula limits.",
    category: "Typography & Reading",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Short sentences, active verbs, clear headings, and bullet lists reduce cognitive friction across every industry.",
    keyTakeaways: [
      "Keep sentences concise (15–20 words average) and use active voice.",
      "Break walls of text with descriptive subheadings and scannable lists.",
      "Readability formulas are English estimates and never replace human editorial review.",
    ],
    sections: [
      {
        heading: "Understanding Readability Metrics Honestly",
        paragraphs: [
          "Flesch Reading Ease and Flesch-Kincaid Grade Level approximate complexity using average sentence length and English syllable heuristics. They are helpful coaching signals, not universal truth across every language.",
        ],
      },
    ],
    wcagReferences: ["3.1.5 Reading Level"],
    relatedToolSlugs: ["readability-checker", "plain-language-checker", "flesch-kincaid-grade-level"],
    relatedGuideSlugs: ["typography-for-low-vision"],
    faqs: [{ question: "Does plain language apply to error messages?", answer: "Yes! Clear, specific error messages help everyone fix mistakes quickly without stress." }],
  },
  {
    slug: "typography-for-low-vision",
    title: "Accessible Typography for Low Vision & Dyslexia",
    seoTitle: "Accessible Typography Guide — Font Choice, Line Measure & Alignment",
    metaDescription:
      "Practical CSS typography guidelines for readable font sizes, unitless line-height, 60–75ch paragraph width, and open-counter typefaces.",
    category: "Typography & Reading",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Combine clear typefaces, comfortable 65ch line lengths, 1.5+ line height, and rem sizing for effortless reading.",
    keyTakeaways: [
      "Use >= 16px (1rem) body copy and unitless line-height around 1.5–1.7.",
      "Limit paragraph width to 45–80 characters (max-width: 68ch) and avoid justified text.",
    ],
    sections: [
      {
        heading: "Why Measure (Line Width) Matters",
        paragraphs: [
          "Both ultra-narrow columns and ultra-wide 120-character lines slow reading down and cause line-skipping.",
        ],
      },
    ],
    wcagReferences: ["1.4.4 Resize Text", "1.4.8 Visual Presentation"],
    relatedToolSlugs: ["paragraph-width-tester", "readable-font-comparison", "dyslexia-friendly-font-preview"],
    relatedGuideSlugs: ["wcag-text-spacing-1-4-12", "plain-language-and-readability"],
    faqs: [{ question: "Should I avoid all-caps text for headings?", answer: "Long all-caps passages lose distinctive word-shape ascenders/descenders and reduce reading speed—use normal title/sentence case." }],
  },
  {
    slug: "focus-indicators-wcag-22",
    title: "Designing High-Contrast Focus Indicators for WCAG 2.2",
    seoTitle: "Focus Indicators Guide — WCAG 2.4.7, 2.4.11 & 2.4.13 CSS Patterns",
    metaDescription:
      "Build unmistakable :focus-visible outlines using dual rings, outline-offset, and scroll-padding-top for WCAG 2.2 AA and AAA.",
    category: "Keyboard & Focus",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Learn how to replace browser default focus rings safely with high-contrast, unobstructed :focus-visible styles.",
    keyTakeaways: [
      "Never remove outline without providing a stronger :focus-visible alternative.",
      "Ensure >= 3:1 contrast against adjacent surfaces and >= 2px perimeter thickness.",
      "Use scroll-padding-top so sticky headers never cover focused elements (2.4.11).",
    ],
    sections: [
      {
        heading: "Dual-Color Focus Rings",
        paragraphs: [
          "Pairing a light inner gap with a dark outer outline guarantees visibility on both white cards and dark hero banners.",
        ],
        codeExample: {
          label: "Universal Focus Ring CSS",
          good: ":focus-visible {\n  outline: 2px solid #1d4ed8;\n  outline-offset: 2px;\n}",
        },
      },
    ],
    wcagReferences: ["2.4.7", "2.4.11", "2.4.13", "1.4.11"],
    relatedToolSlugs: ["focus-indicator-contrast-checker", "focus-indicator-preview", "focus-visibility-tester"],
    relatedGuideSlugs: ["keyboard-accessibility"],
    faqs: [{ question: "Why not use :focus instead of :focus-visible?", answer: ":focus-visible gives keyboard users crisp outlines while letting mouse clicks stay visually minimal." }],
  },
  {
    slug: "modal-dialog-accessibility",
    title: "Accessible Modal Dialogs: Focus Trap, Escape & Focus Restoration",
    seoTitle: "Accessible Modal Dialog Guide — Native <dialog> & ARIA Pattern",
    metaDescription:
      "Build accessible modal dialogs that move focus inside on open, contain Tab, close on Escape, and restore focus to the opener.",
    category: "Keyboard & Focus",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary: "Prevent focus leaks and traps with native <dialog>.showModal() or WAI-ARIA modal focus management.",
    keyTakeaways: [
      "Move focus inside the dialog upon opening.",
      "Keep Tab and Shift+Tab inside the open modal (inert background).",
      "Always close on Escape and return focus to the trigger button.",
    ],
    sections: [
      {
        heading: "Preferring Native <dialog>",
        paragraphs: [
          "Calling dialog.showModal() automatically traps focus inside the modal, enables Escape dismissal, and makes the background page inert.",
        ],
      },
    ],
    wcagReferences: ["2.1.1", "2.1.2", "2.4.3", "4.1.2"],
    relatedToolSlugs: ["accessible-modal-generator", "modal-keyboard-testing-guide", "focus-management-tester"],
    relatedGuideSlugs: ["keyboard-accessibility"],
    faqs: [{ question: "Do non-modal popovers need focus trapping?", answer: "No—only modal dialogs that block background interaction should trap Tab focus." }],
  },
  {
    slug: "how-to-conduct-an-accessibility-audit",
    title: "How to Conduct a Practical Website Accessibility Audit",
    seoTitle: "How to Conduct an Accessibility Audit — Step-by-Step Workflow",
    metaDescription:
      "Combine automated scanning, keyboard walkthroughs, zoom/reflow tests, and screen reader passes into a repeatable WCAG 2.2 audit.",
    category: "Audits & Reporting",
    readingTimeMinutes: 7,
    updatedAt: "2026-11-15",
    summary: "Follow a structured 4-stage audit methodology across representative templates and key user journeys.",
    keyTakeaways: [
      "Sample representative pages plus critical flows (auth, search, forms, checkout).",
      "Combine automated DOM tools (~35% coverage) with manual keyboard, zoom, and screen-reader testing.",
      "Prioritize issues by user impact and template frequency before building remediation sprints.",
    ],
    sections: [
      {
        heading: "The 4-Stage Audit Loop",
        paragraphs: [
          "1. Scope key templates and flows. 2. Run automated HTML/contrast/ARIA checks. 3. Run manual keyboard + 400% zoom + screen reader tests. 4. Document reproducible findings and prioritize remediation.",
        ],
      },
    ],
    wcagReferences: ["WCAG-EM Evaluation Methodology"],
    relatedToolSlugs: ["accessibility-audit-checklist", "accessibility-audit-report-builder", "accessibility-issue-prioritizer"],
    relatedGuideSlugs: ["automated-vs-manual-accessibility-testing", "writing-accessibility-bug-reports"],
    faqs: [{ question: "How long does an audit take?", answer: "A focused 5-page template audit typically takes a few hours of combined automated and manual testing." }],
  },
  {
    slug: "creating-accessible-tables",
    title: "Creating Accessible Data Tables: <caption>, <thead> & <th scope>",
    seoTitle: "Accessible Data Tables Guide — HTML & Document Table Semantics",
    metaDescription:
      "How to build accessible HTML and document tables using <caption>, <thead>, <th scope='col|row'>, and keyboard-scrollable wrappers.",
    category: "HTML & Semantics",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Make data tables effortless to navigate in screen readers on desktop and mobile.",
    keyTakeaways: [
      "Always use <th> with scope='col' or scope='row' for headers—never bold <td> cells.",
      "Provide a <caption> describing the table's purpose.",
      "Avoid merged cells and layout tables.",
    ],
    sections: [
      {
        heading: "Responsive Overflow Without Breaking Reflow",
        paragraphs: [
          "Wrap wide tables in an overflow-x: auto container with tabindex='0' and role='region' so keyboard users can scroll wide columns.",
        ],
      },
    ],
    wcagReferences: ["1.3.1 Info and Relationships"],
    relatedToolSlugs: ["table-accessibility-checker", "accessible-table-generator", "accessible-table-structure-generator"],
    relatedGuideSlugs: ["accessible-html"],
    faqs: [{ question: "Are HTML tables ever okay for page layout?", answer: "No—use CSS Grid/Flexbox for layout; if legacy layout tables exist, add role='presentation'." }],
  },
  {
    slug: "document-headings-and-bookmarks",
    title: "Document Headings & Bookmarks: Preparing Word & Docs for PDF Export",
    seoTitle: "Document Headings & Bookmarks Guide — Word, Docs & PDF",
    metaDescription:
      "Use real Heading styles (H1–H6) in Word and Google Docs so exported PDFs automatically include accessible tags and bookmark navigation.",
    category: "Documents & PDF",
    readingTimeMinutes: 4,
    updatedAt: "2026-11-15",
    summary: "Why built-in Heading styles matter far more than bold 18pt font overrides in office documents.",
    keyTakeaways: [
      "Always use built-in Heading 1–6 styles rather than manually resizing bold text.",
      "Enable 'Document structure tags for accessibility' and bookmarks when exporting PDFs.",
    ],
    sections: [
      {
        heading: "Source-First Accessibility",
        paragraphs: [
          "Fixing headings, table headers, and alt text in the original Word or Google Docs file automatically carries into tagged PDF exports.",
        ],
      },
    ],
    wcagReferences: ["1.3.1", "2.4.6"],
    relatedToolSlugs: ["document-heading-structure-checker", "document-accessibility-checklist", "pdf-accessibility-inspector"],
    relatedGuideSlugs: ["pdf-accessibility"],
    faqs: [{ question: "Does Google Docs export tagged PDFs natively?", answer: "Modern Google Docs PDF exports retain basic tags for headings and links, though complex tables often still benefit from review." }],
  },
  {
    slug: "touch-target-sizing-wcag-22",
    title: "Touch Target Sizing in WCAG 2.2: 24×24px AA vs. 44×44px AAA",
    seoTitle: "Touch Target Sizing Guide — WCAG 2.5.8 (24px) & 2.5.5 (44px)",
    metaDescription:
      "Learn how WCAG 2.5.8 Target Size (Minimum) works, including the 24px spacing offset rule, inline link exceptions, and 44px AAA targets.",
    category: "Mobile & Responsive",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Prevent accidental taps on small icon buttons, pagination links, and checkboxes.",
    keyTakeaways: [
      "WCAG 2.5.8 (AA) requires interactive targets to be >= 24×24 CSS px or have 24px spacing clearance.",
      "WCAG 2.5.5 (AAA) and mobile OS guidelines recommend >= 44×44 CSS px.",
      "Use padding on icon buttons so hit area grows even when the visible icon stays 16–20px.",
    ],
    sections: [
      {
        heading: "Padding Expands Hit Areas Cleanly",
        paragraphs: [
          "You don't need giant 44px icons—simply give the enclosing <button> min-width: 44px; min-height: 44px (or at least 24px for AA) centered around the icon.",
        ],
      },
    ],
    wcagReferences: ["2.5.8 Target Size (Minimum)", "2.5.5 Target Size (Enhanced)"],
    relatedToolSlugs: ["touch-target-size-checker", "mobile-accessibility-checklist"],
    relatedGuideSlugs: ["wcag-22-aa", "responsive-reflow-1-4-10"],
    faqs: [{ question: "Do inline links in paragraphs fail 2.5.8?", answer: "No—links inside sentences or blocks of text are exempt from 2.5.8." }],
  },
  {
    slug: "responsive-reflow-1-4-10",
    title: "Responsive Reflow (WCAG 1.4.10): Designing for 320px & 400% Zoom",
    seoTitle: "Responsive Reflow Guide — WCAG 1.4.10 320px CSS Width",
    metaDescription:
      "Build responsive layouts that reflow cleanly at 320px CSS width (1280px at 400% zoom) without horizontal scrolling.",
    category: "Mobile & Responsive",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Ensure low-vision zoom users and mobile readers never scroll sideways to read a single sentence.",
    keyTakeaways: [
      "Test every page at 320px viewport width (equivalent to 1280px zoomed 400%).",
      "Avoid rigid min-width values > 280px and use CSS clamp(rem + vw) for zoom-safe fluid type.",
    ],
    sections: [
      {
        heading: "Why 320px Matters on Desktop Too",
        paragraphs: [
          "A desktop user zooming a 1280px browser window to 400% triggers your 320px mobile breakpoint! Ensuring mobile layouts stay clean serves both mobile and desktop magnifier users.",
        ],
      },
    ],
    wcagReferences: ["1.4.10 Reflow", "1.4.4 Resize Text"],
    relatedToolSlugs: ["zoom-accessibility-preview", "mobile-text-scaling-preview", "responsive-text-accessibility-tester"],
    relatedGuideSlugs: ["touch-target-sizing-wcag-22"],
    faqs: [{ question: "Are sticky headers allowed at 400% zoom?", answer: "Yes, provided they don't consume most of the screen height or cover focused controls (2.4.11)." }],
  },
  {
    slug: "mobile-form-usability",
    title: "Mobile Form Accessibility: Labels, Inputmode & Autocomplete",
    seoTitle: "Mobile Form Accessibility Guide — Inputmode, Autocomplete & Tap Targets",
    metaDescription:
      "Make mobile forms fast and accessible with semantic input types, autocomplete attributes, generous tap targets, and clear inline validation.",
    category: "Mobile & Responsive",
    readingTimeMinutes: 4,
    updatedAt: "2026-11-15",
    summary: "Reduce mobile form friction with smart virtual keyboards, autofill, and clear error recovery.",
    keyTakeaways: [
      "Keep visible labels above inputs—never rely on disappearing placeholders.",
      "Use inputmode='numeric' for PIN/OTP codes and autocomplete tokens for personal data.",
    ],
    sections: [
      {
        heading: "Right Keyboard, Right Autofill",
        paragraphs: [
          "Setting type='email' and autocomplete='email' brings up '@' keys and password/autofill suggestions automatically, helping users with motor or cognitive fatigue.",
        ],
      },
    ],
    wcagReferences: ["1.3.5", "2.5.8", "3.3.2"],
    relatedToolSlugs: ["mobile-form-accessibility-checker", "touch-target-size-checker"],
    relatedGuideSlugs: ["accessible-forms-and-labels"],
    faqs: [{ question: "Does autocomplete help WCAG 3.3.8 Accessible Authentication?", answer: "Yes! Supporting autocomplete='current-password' and password paste helps satisfy Accessible Authentication." }],
  },
  {
    slug: "writing-accessibility-bug-reports",
    title: "Writing Actionable Accessibility Bug Reports for Engineering Teams",
    seoTitle: "Writing Accessibility Bug Reports — Templates & Examples",
    metaDescription:
      "Write clear, reproducible accessibility Jira/GitHub tickets with element selectors, WCAG references, screen reader vs. expected output, and fixes.",
    category: "Audits & Reporting",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Help developers fix accessibility defects on the first try with exact reproduction steps and expected assistive-tech behavior.",
    keyTakeaways: [
      "Include exact URL/component, WCAG criterion, severity, environment (OS/Browser/AT), and steps to reproduce.",
      "Describe Actual vs. Expected behavior and provide a short HTML/ARIA fix snippet.",
    ],
    sections: [
      {
        heading: "Anatomy of a Great A11y Ticket",
        paragraphs: [
          "Instead of 'Header menu not accessible', write: 'Header dropdown button lacks aria-expanded state and Escape dismissal (WCAG 4.1.2, 2.1.1). Expected: pressing Escape closes menu and returns focus to toggle button.'",
        ],
      },
    ],
    wcagReferences: ["QA & Engineering Workflows"],
    relatedToolSlugs: ["accessibility-issue-tracker", "accessibility-issue-prioritizer", "accessibility-audit-report-builder"],
    relatedGuideSlugs: ["how-to-conduct-an-accessibility-audit"],
    faqs: [{ question: "Should every bug report include a WCAG criterion?", answer: "Yes, referencing the exact WCAG SC (e.g., 4.1.2 A) helps teams understand severity and rationale." }],
  },
  {
    slug: "accessibility-testing-in-ci",
    title: "Integrating Accessibility Testing into Developer & CI Workflows",
    seoTitle: "Accessibility Testing in CI/CD — Linting, axe-core & Manual Gates",
    metaDescription:
      "Shift accessibility left with ESLint JSX checks, automated axe-core component tests, and lightweight manual keyboard smoke tests in PRs.",
    category: "Audits & Reporting",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Catch contrast, label, and ARIA regressions early in pull requests before code reaches production.",
    keyTakeaways: [
      "Use eslint-plugin-jsx-a11y and axe-core unit/E2E assertions in CI.",
      "Pair CI automation with a 2-minute PR keyboard Tab/Enter/Escape check.",
    ],
    sections: [
      {
        heading: "Catching Regressions Early",
        paragraphs: [
          "Automated CI checks catch ~30–40% of issues at zero ongoing manual cost, freeing QA engineers to focus on keyboard flows, screen readers, and real usability.",
        ],
      },
    ],
    wcagReferences: ["CI/CD Quality Gates"],
    relatedToolSlugs: ["accessibility-qa-testing-planner", "accessibility-regression-checklist", "html-accessibility-checker"],
    relatedGuideSlugs: ["automated-vs-manual-accessibility-testing"],
    faqs: [{ question: "Can CI automation replace manual QA?", answer: "No—CI tools cannot reliably judge alt text accuracy, logical focus flow, or cognitive clarity." }],
  },
  {
    slug: "automated-vs-manual-accessibility-testing",
    title: "Automated vs. Manual Accessibility Testing: What Tools Can & Cannot Check",
    seoTitle: "Automated vs. Manual Accessibility Testing — Honest Coverage Guide",
    metaDescription:
      "Understand why automated checkers catch 30–40% of WCAG issues and why manual keyboard, zoom, and screen-reader testing remains mandatory.",
    category: "Audits & Reporting",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Set honest expectations for automated tools vs. assisted checks vs. human evaluation.",
    keyTakeaways: [
      "Automated checks excel at missing alt attributes, contrast math, duplicate IDs, and broken ARIA refs.",
      "Human evaluation is required for alt text meaning, keyboard traps, focus visibility, captions, and reading order.",
    ],
    sections: [
      {
        heading: "Three Tiers of Verification",
        paragraphs: [
          "1. Automated: deterministic DOM and color math checks. 2. Assisted: tools that visualize heading trees, focus stops, or extracted PDF streams for a human to inspect. 3. Manual: real keyboard, 400% zoom, and screen-reader walkthroughs.",
        ],
      },
    ],
    wcagReferences: ["WCAG 2.2 Conformance Evaluation"],
    relatedToolSlugs: ["wcag-success-criteria-explorer", "html-accessibility-checker", "keyboard-accessibility-tester"],
    relatedGuideSlugs: ["how-to-conduct-an-accessibility-audit", "screen-reader-testing-basics"],
    faqs: [{ question: "Why do overlay widgets claiming 'instant compliance' fail?", answer: "JavaScript overlays cannot fix missing structural semantics, alt text meaning, complex widget focus traps, or video captions." }],
  },
  {
    slug: "screen-reader-testing-basics",
    title: "Screen Reader Testing Basics: NVDA, VoiceOver & TalkBack Quickstart",
    seoTitle: "Screen Reader Testing Basics — NVDA, VoiceOver & TalkBack Shortcuts",
    metaDescription:
      "A beginner-friendly developer guide to testing websites with free built-in screen readers: NVDA on Windows, VoiceOver on macOS/iOS, and TalkBack on Android.",
    category: "Audits & Reporting",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary: "Learn the 6 essential shortcuts to verify headings, landmarks, links, and forms in NVDA and VoiceOver.",
    keyTakeaways: [
      "Test Chrome/Firefox with NVDA (free, Windows) and Safari with VoiceOver (built into macOS/iOS).",
      "Check heading list, landmark navigation, form field announcements, and live status messages.",
    ],
    sections: [
      {
        heading: "Essential Quick Shortcuts",
        paragraphs: [
          "In NVDA: H jumps to next heading, D jumps to next landmark, Tab jumps between interactive controls, and Insert+F7 opens the Elements List. In macOS VoiceOver: Cmd+F5 toggles VoiceOver and VO+U opens the Rotor.",
        ],
      },
    ],
    wcagReferences: ["4.1.2", "4.1.3", "1.3.1"],
    relatedToolSlugs: ["accessibility-testing-notes-manager", "aria-live-region-tester", "accessible-name-checker"],
    relatedGuideSlugs: ["automated-vs-manual-accessibility-testing", "aria-live-regions-guide"],
    faqs: [{ question: "Do developers need to test with every screen reader?", answer: "Testing consistently with one desktop combo (e.g., NVDA + Chrome/Firefox or VoiceOver + Safari) catches the vast majority of semantic bugs." }],
  },
];
