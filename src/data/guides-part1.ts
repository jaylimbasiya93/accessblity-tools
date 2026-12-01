import type { GuideDefinition } from "@/types/guides";

export const GUIDES_PART_1: GuideDefinition[] = [
  {
    slug: "what-is-wcag",
    title: "What Is WCAG? Complete Guide to Web Content Accessibility Guidelines",
    seoTitle: "What Is WCAG? Guide to WCAG 2.2 Principles, Levels & Standards",
    metaDescription:
      "Learn how the W3C Web Content Accessibility Guidelines (WCAG 2.2) work, including the four POUR principles and Levels A, AA, and AAA.",
    category: "WCAG & Standards",
    readingTimeMinutes: 7,
    updatedAt: "2026-11-15",
    summary:
      "Understand the W3C Web Content Accessibility Guidelines (WCAG), the POUR principles (Perceivable, Operable, Understandable, Robust), and how conformance levels A, AA, and AAA fit into modern web development.",
    keyTakeaways: [
      "WCAG is organized around four principles: Perceivable, Operable, Understandable, and Robust (POUR).",
      "WCAG 2.2 is backwards-compatible with 2.0 and 2.1, adding 9 new criteria focused on focus visibility, target size, and cognitive load.",
      "Level AA is the practical baseline referenced by most global accessibility policies and standards.",
    ],
    sections: [
      {
        heading: "The Four POUR Principles",
        paragraphs: [
          "Every WCAG success criterion sits under one of four foundational principles published by the W3C Web Accessibility Initiative (WAI): Perceivable, Operable, Understandable, and Robust.",
          "Perceivable means information cannot be invisible to all of a user's senses (e.g., text alternatives for images, captions for audio, contrast for text). Operable ensures every control works via keyboard and provides enough time and clear navigation. Understandable requires clear language, predictable navigation, and helpful form error guidance. Robust ensures markup works cleanly across current and future assistive technologies.",
        ],
        bulletPoints: [
          "Perceivable: Alt text, captions, semantic relationships, color contrast.",
          "Operable: Keyboard access, no traps, focus indicators, target sizes.",
          "Understandable: Page language, consistent navigation, error suggestions.",
          "Robust: Valid name, role, value, and status messages.",
        ],
      },
      {
        heading: "Conformance Levels: A, AA, and AAA",
        paragraphs: [
          "Level A represents minimum foundational barriers (missing alt text, keyboard traps, missing form labels). Level AA addresses the major barriers encountered across typical sites (4.5:1 color contrast, focus visibility, 320px reflow, 24×24px minimum target size).",
          "Level AAA provides enhanced accessibility (7:1 contrast, 44×44px target sizes, sign language, reading level summaries). W3C notes that while full-site AAA isn't possible for every content type, teams should adopt individual AAA enhancements wherever feasible.",
        ],
      },
    ],
    wcagReferences: ["WCAG 2.2 Specification (W3C)"],
    relatedToolSlugs: ["wcag-22-checklist", "wcag-success-criteria-explorer", "wcag-22-aa-checklist"],
    relatedGuideSlugs: ["wcag-22-aa", "automated-vs-manual-accessibility-testing"],
    faqs: [
      {
        question: "Is WCAG 2.2 backwards compatible with WCAG 2.1?",
        answer: "Yes. Meeting WCAG 2.2 Level AA automatically satisfies WCAG 2.1 and 2.0 Level AA (note that WCAG 2.2 also marked 4.1.1 Parsing as obsolete/removed).",
      },
    ],
  },
  {
    slug: "wcag-22-aa",
    title: "WCAG 2.2 AA Explained: All New Criteria & Practical Compliance",
    seoTitle: "WCAG 2.2 AA Guide — What's New & How to Test Every Criterion",
    metaDescription:
      "Practical developer and designer breakdown of WCAG 2.2 Level AA, covering Focus Not Obscured, Dragging Movements, Target Size Minimum, Consistent Help, Redundant Entry, and Accessible Authentication.",
    category: "WCAG & Standards",
    readingTimeMinutes: 8,
    updatedAt: "2026-11-15",
    summary:
      "A clear developer-focused walkthrough of the 6 new Level A and AA criteria introduced in WCAG 2.2 and how to implement and test each one.",
    keyTakeaways: [
      "2.4.11 Focus Not Obscured (AA): Sticky headers and banners must never completely hide the focused control.",
      "2.5.7 Dragging Movements (AA): Provide single-click alternatives to drag-and-drop and sliders.",
      "2.5.8 Target Size (Minimum) (AA): Interactive targets must be at least 24×24 CSS px or maintain 24px spacing.",
      "3.3.8 Accessible Authentication (AA): Never block password paste or require cognitive puzzles without alternatives.",
    ],
    sections: [
      {
        heading: "Key Additions in WCAG 2.2 A & AA",
        paragraphs: [
          "WCAG 2.2 focuses heavily on real-world friction points for keyboard users, people with fine-motor impairments, and users with cognitive disabilities.",
          "For example, 2.4.11 Focus Not Obscured ensures fixed cookie banners or sticky navbars don't swallow focused links when tabbing down a page—often solvable with CSS scroll-padding-top.",
        ],
        codeExample: {
          label: "Preventing sticky headers from obscuring focus (2.4.11)",
          good: "html {\n  scroll-padding-top: 5.5rem;\n}\n:focus-visible {\n  outline: 2px solid #2563eb;\n  outline-offset: 2px;\n}",
        },
      },
      {
        heading: "Cognitive & Input Relief (3.2.6, 3.3.7, 3.3.8)",
        paragraphs: [
          "Consistent Help (3.2.6 A) keeps support links in the same relative order across pages. Redundant Entry (3.3.7 A) stops forcing users to re-type information already provided earlier in the same checkout or onboarding flow.",
          "Accessible Authentication (3.3.8 AA) ensures login flows support password managers, copy/paste, and passkeys rather than blocking paste on password inputs.",
        ],
      },
    ],
    wcagReferences: ["2.4.11", "2.5.7", "2.5.8", "3.2.6", "3.3.7", "3.3.8"],
    relatedToolSlugs: ["wcag-22-aa-checklist", "touch-target-size-checker", "focus-visibility-tester"],
    relatedGuideSlugs: ["what-is-wcag", "touch-target-sizing-wcag-22"],
    faqs: [
      {
        question: "Did WCAG 2.2 remove 4.1.1 Parsing?",
        answer: "Yes. Because modern HTML5 parsers and assistive technologies handle malformed syntax consistently, W3C removed 4.1.1 in WCAG 2.2 (duplicate IDs breaking labels/ARIA are still caught under 1.3.1 and 4.1.2).",
      },
    ],
  },
  {
    slug: "color-contrast-requirements",
    title: "WCAG Color Contrast Requirements: 4.5:1, 7:1 & 3:1 Explained",
    seoTitle: "Color Contrast Requirements — WCAG 1.4.3, 1.4.6 & 1.4.11 Guide",
    metaDescription:
      "Master WCAG color contrast ratios: normal text vs. large text, non-text UI components, hover/focus states, and exact relative luminance formulas.",
    category: "Color & Visuals",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary:
      "Learn exact WCAG 2.2 contrast thresholds for body copy, bold headings, buttons, form borders, icons, and focus indicators.",
    keyTakeaways: [
      "Normal text requires 4.5:1 at Level AA (7:1 at AAA).",
      "Large text (>=24px regular or >=18.67px bold) requires 3:1 at AA (4.5:1 at AAA).",
      "UI borders, meaningful icons, and focus indicators require 3:1 against adjacent colors (1.4.11).",
    ],
    sections: [
      {
        heading: "How WCAG Calculates Contrast",
        paragraphs: [
          "WCAG measures contrast ratio from 1:1 (no contrast) to 21:1 (black on white) using linearized sRGB relative luminance. Green contributes 71.52% of perceived luminance, red 21.26%, and blue 7.22%.",
        ],
        codeExample: {
          label: "Accessible Slate Text vs. Subtle Gray",
          bad: ".caption { color: #94a3b8; background: #ffffff; } /* 2.56:1 - Fails AA */",
          good: ".caption { color: #475569; background: #ffffff; } /* 7.58:1 - Passes AA & AAA */",
        },
      },
    ],
    wcagReferences: ["1.4.3 Contrast (Minimum)", "1.4.6 Contrast (Enhanced)", "1.4.11 Non-text Contrast"],
    relatedToolSlugs: ["color-contrast-checker", "accessible-color-palette-generator", "ui-component-contrast-checker"],
    relatedGuideSlugs: ["color-blindness-and-ui-design", "focus-indicators-wcag-22"],
    faqs: [
      {
        question: "Do placeholder texts inside inputs need 4.5:1 contrast?",
        answer: "Yes, if placeholder text conveys helpful instructions or labels, it must meet 4.5:1 contrast against the input background.",
      },
    ],
  },
  {
    slug: "how-to-write-alt-text",
    title: "How to Write Effective Alt Text for Images (WCAG 1.1.1 Guide)",
    seoTitle: "How to Write Alt Text — Informative, Functional & Decorative Rules",
    metaDescription:
      "Learn practical techniques for writing concise, context-driven alt text for photos, icons, charts, and decorative images.",
    category: "Images & Media",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary:
      "Context determines everything in alt text: learn when to describe, when to write action verbs for buttons/links, and when to use empty alt=\"\".",
    keyTakeaways: [
      "Informative images describe the meaning in context, not a literal pixel inventory.",
      "Functional images inside buttons/links describe the action or destination (e.g., 'Search', 'Download PDF').",
      "Purely decorative images must use empty alt=\"\" so screen readers skip them.",
    ],
    sections: [
      {
        heading: "Context Over Literal Description",
        paragraphs: [
          "Avoid boilerplate phrases like 'Image of' or 'Picture showing'—screen readers announce the image role automatically. Keep descriptions concise and focused on why the image appears on that specific page.",
        ],
        codeExample: {
          label: "Informative vs. Decorative Markup",
          bad: '<img src="arrow.png" alt="Right blue arrow graphic">\n<img src="banner.jpg">',
          good: '<button aria-label="Next slide"><img src="arrow.png" alt=""></button>\n<img src="banner.jpg" alt="Engineers pairing at a desk reviewing accessibility checks">',
        },
      },
    ],
    wcagReferences: ["1.1.1 Non-text Content"],
    relatedToolSlugs: ["image-alt-text-checker", "alt-text-writing-assistant", "decorative-image-checker"],
    relatedGuideSlugs: ["decorative-vs-informative-images", "svg-accessibility-best-practices"],
    faqs: [
      {
        question: "Should I put keywords in alt text for SEO?",
        answer: "Write for human screen reader users first. Natural, accurate alt text naturally helps image search without spammy keyword stuffing.",
      },
    ],
  },
  {
    slug: "accessible-html",
    title: "Accessible Semantic HTML: Building on Native Elements",
    seoTitle: "Accessible Semantic HTML Guide — Native Controls & Landmarks",
    metaDescription:
      "Why semantic HTML elements (<button>, <nav>, <main>, <label>, <table>) unlock keyboard, screen reader, and voice-control support automatically.",
    category: "HTML & Semantics",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary:
      "Semantic HTML gives you roles, states, and keyboard behaviors for free. Learn how to avoid div-soup anti-patterns.",
    keyTakeaways: [
      "Use <button> for actions and <a href> for navigation.",
      "Wrap page sections in landmarks (<header>, <nav>, <main>, <footer>).",
      "Always set <html lang='...'> and a descriptive <title>.",
    ],
    sections: [
      {
        heading: "Native Buttons vs. Clickable Divs",
        paragraphs: [
          "A native <button> participates in Tab order, fires on both Enter and Space, supports disabled states, and announces as 'button'. Rebuilding all of that on a <div> takes dozens of lines of fragile ARIA and JavaScript.",
        ],
        codeExample: {
          label: "Use native interactive tags",
          bad: '<div class="btn" onclick="save()">Save</div>',
          good: '<button type="button" onclick="save()">Save</button>',
        },
      },
    ],
    wcagReferences: ["1.3.1", "2.1.1", "3.1.1", "4.1.2"],
    relatedToolSlugs: ["html-accessibility-checker", "semantic-html-checker", "semantic-html-code-generator"],
    relatedGuideSlugs: ["heading-hierarchy-and-landmarks", "accessible-forms-and-labels"],
    faqs: [
      {
        question: "Can I style a native <button> to look like anything?",
        answer: "Yes! CSS resets like background: transparent; border: none; let a native <button> match any visual design while keeping full accessibility.",
      },
    ],
  },
  {
    slug: "keyboard-accessibility",
    title: "Keyboard Accessibility Guide: Tab, Focus Order & No Traps",
    seoTitle: "Keyboard Accessibility Guide — Testing & Implementing Keyboard UX",
    metaDescription:
      "Learn how to test and build keyboard-accessible websites covering Tab, Shift+Tab, Enter, Space, Escape, Arrow keys, and focus restoration.",
    category: "Keyboard & Focus",
    readingTimeMinutes: 7,
    updatedAt: "2026-11-15",
    summary:
      "Keyboard navigation underpins not just keyboard-only users, but screen readers, switch devices, and sip-and-puff hardware.",
    keyTakeaways: [
      "Every interactive control must work without a mouse (2.1.1).",
      "Focus order must follow logical visual order without positive tabindex (2.4.3).",
      "Users must never get trapped inside widgets or embeds (2.1.2).",
    ],
    sections: [
      {
        heading: "The 5-Minute Keyboard Audit",
        paragraphs: [
          "Put your mouse aside and press Tab from the address bar. Verify you see a clear skip link, can reach every menu/button/form field, activate controls with Enter/Space, dismiss overlays with Escape, and never hit an invisible trap.",
        ],
      },
    ],
    wcagReferences: ["2.1.1", "2.1.2", "2.4.1", "2.4.3", "2.4.7"],
    relatedToolSlugs: ["keyboard-accessibility-tester", "focus-order-visualizer", "tabindex-checker"],
    relatedGuideSlugs: ["focus-indicators-wcag-22", "modal-dialog-accessibility"],
    faqs: [
      {
        question: "Does Spacebar activate links or only buttons?",
        answer: "By browser convention, Enter activates both links and buttons, whereas Space activates buttons, checkboxes, and native controls (and scrolls the page on links).",
      },
    ],
  },
  {
    slug: "aria-attributes-explained",
    title: "WAI-ARIA Attributes Explained: Roles, States & Properties",
    seoTitle: "ARIA Attributes Explained — Practical Guide to Using WAI-ARIA Safely",
    metaDescription:
      "Learn the Five Rules of ARIA and how to use role, aria-label, aria-labelledby, aria-expanded, aria-controls, and aria-live safely.",
    category: "ARIA & Engineering",
    readingTimeMinutes: 7,
    updatedAt: "2026-11-15",
    summary:
      "Bad ARIA is worse than no ARIA. Learn when to reach for WAI-ARIA attributes and how to pair them with real keyboard state updates.",
    keyTakeaways: [
      "First Rule of ARIA: Prefer native HTML elements whenever available.",
      "ARIA attributes only update the accessibility tree—they do not add keyboard event listeners or visual styles.",
      "Always verify aria-labelledby and aria-describedby IDs exist in the DOM.",
    ],
    sections: [
      {
        heading: "Essential State Attributes",
        paragraphs: [
          "Interactive disclosures, tabs, and toggles rely on live state attributes like aria-expanded, aria-selected, aria-pressed, and aria-invalid that update dynamically via JavaScript.",
        ],
        codeExample: {
          label: "Disclosure button with aria-expanded",
          good: '<button type="button" aria-expanded="false" aria-controls="faq-1">Shipping details</button>\n<div id="faq-1" hidden>Ships in 2 business days.</div>',
        },
      },
    ],
    wcagReferences: ["4.1.2 Name, Role, Value", "4.1.3 Status Messages"],
    relatedToolSlugs: ["aria-attribute-checker", "aria-role-validator", "accessible-accordion-generator"],
    relatedGuideSlugs: ["accessible-name-computation", "aria-live-regions-guide"],
    faqs: [
      {
        question: "What happens if I put aria-hidden='true' on a focused button?",
        answer: "Assistive technology users can land on an interactive control that announces nothing—never place aria-hidden='true' on focusable elements or ancestors of focusable elements.",
      },
    ],
  },
  {
    slug: "pdf-accessibility",
    title: "PDF Accessibility Guide: Tagged PDFs, Reading Order & Limitations",
    seoTitle: "PDF Accessibility Guide — Tags, Bookmarks, Alt Text & PDF/UA",
    metaDescription:
      "Understand what makes a PDF accessible: document tags, OCR for scans, reading order, metadata titles, bookmarks, and when HTML is a better alternative.",
    category: "Documents & PDF",
    readingTimeMinutes: 7,
    updatedAt: "2026-11-15",
    summary:
      "Learn how tagged PDFs work, why 'Print to PDF' destroys accessibility, and how to inspect PDFs responsibly in the browser.",
    keyTakeaways: [
      "Export using 'Save As / Export Tagged PDF' from Word, Docs, or InDesign—never 'Print to PDF'.",
      "Scanned image-only PDFs contain zero readable text without OCR and proper tagging.",
      "Consider publishing public forms and guides as responsive HTML pages first.",
    ],
    sections: [
      {
        heading: "Why 'Print to PDF' Breaks Accessibility",
        paragraphs: [
          "Printing to PDF flattens headings, lists, alt text, hyperlinks, and tables into raw visual drawing commands. Screen readers lose structural navigation completely.",
        ],
      },
      {
        heading: "Browser Inspection vs. Full PDF/UA Validation",
        paragraphs: [
          "Browser tools like PDF.js can inspect document metadata, outlines/bookmarks, text extractability, and basic structure trees locally—but full PDF/UA (ISO 14289) validation and visual tag remediation require dedicated authoring/remediation software and screen-reader testing.",
        ],
      },
    ],
    wcagReferences: ["1.1.1", "1.3.1", "1.3.2", "2.4.2"],
    relatedToolSlugs: ["pdf-accessibility-inspector", "pdf-metadata-inspector", "pdf-text-extraction-inspector"],
    relatedGuideSlugs: ["document-headings-and-bookmarks", "creating-accessible-tables"],
    faqs: [
      {
        question: "When should we replace a PDF with an HTML webpage?",
        answer: "Whenever the content doesn't strictly require fixed print pagination—HTML reflows cleanly on mobile, zooms without clipping, and works seamlessly with assistive technology.",
      },
    ],
  },
  {
    slug: "color-blindness-and-ui-design",
    title: "Designing for Color Blindness: Beyond Red vs. Green",
    seoTitle: "Color Blindness UI Design Guide — WCAG 1.4.1 Use of Color",
    metaDescription:
      "Design accessible status badges, charts, inline links, and forms that never rely solely on color to communicate meaning.",
    category: "Color & Visuals",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Ensure every status indicator, chart series, and inline link pairs color with shape, text, underline, or pattern.",
    keyTakeaways: [
      "Always pair red/green states with icons and explicit text labels.",
      "Keep inline text links underlined or maintain >=3:1 contrast vs. surrounding text plus a non-color cue.",
      "Use distinct dash styles, markers, or direct data labels in charts.",
    ],
    sections: [
      {
        heading: "Satisfying WCAG 1.4.1 Use of Color",
        paragraphs: [
          "Red-green deficiencies (Protanopia and Deuteranopia) affect millions of users worldwide. Test designs in grayscale and CVD simulations early.",
        ],
      },
    ],
    wcagReferences: ["1.4.1 Use of Color"],
    relatedToolSlugs: ["color-blindness-simulator", "grayscale-simulator", "color-vision-deficiency-preview"],
    relatedGuideSlugs: ["color-contrast-requirements"],
    faqs: [{ question: "Are colored chart legends accessible?", answer: "Only if bars/lines also use distinct patterns, shapes, or direct value labels alongside color." }],
  },
  {
    slug: "svg-accessibility-best-practices",
    title: "SVG Accessibility Best Practices: Decorative vs. Informative Vectors",
    seoTitle: "SVG Accessibility Best Practices — Inline SVG ARIA, Title & Desc",
    metaDescription:
      "Learn how to make inline SVGs accessible using aria-hidden='true' for decorative icons and role='img' with <title> or aria-label for informative graphics.",
    category: "Images & Media",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Avoid silent or garbled inline SVG announcements across VoiceOver, NVDA, and JAWS.",
    keyTakeaways: [
      "Add aria-hidden='true' and focusable='false' to decorative button/link SVGs.",
      "Add role='img' and aria-labelledby pointing to <title> (or aria-label) on meaningful standalone SVGs.",
    ],
    sections: [
      {
        heading: "Icon Buttons vs. Diagrams",
        paragraphs: [
          "When an SVG sits inside a labeled <button>, hide the SVG with aria-hidden='true' and label the <button> itself. For standalone charts or illustrations, use role='img' plus <title> and <desc>.",
        ],
        codeExample: {
          label: "Accessible Standalone SVG",
          good: '<svg role="img" aria-labelledby="svg-t" viewBox="0 0 24 24">\n  <title id="svg-t">Verified badge</title>\n  <path d="..." />\n</svg>',
        },
      },
    ],
    wcagReferences: ["1.1.1 Non-text Content", "4.1.2 Name, Role, Value"],
    relatedToolSlugs: ["svg-accessibility-checker", "svg-title-description-checker"],
    relatedGuideSlugs: ["how-to-write-alt-text"],
    faqs: [{ question: "Why add role='img' when <title> is already inside <svg>?", answer: "VoiceOver on Safari/iOS frequently skips inline <svg> elements unless role='img' is explicitly declared." }],
  },
  {
    slug: "decorative-vs-informative-images",
    title: "Decorative vs. Informative Images: When to Use Empty alt=\"\"",
    seoTitle: "Decorative vs. Informative Images — Empty alt=\"\" Guide",
    metaDescription:
      "Understand the critical difference between omitting alt, setting alt=\"\", and writing descriptive alt text.",
    category: "Images & Media",
    readingTimeMinutes: 4,
    updatedAt: "2026-11-15",
    summary: "Learn why alt=\"\" is a purposeful accessibility feature—not a mistake—for decorative visuals and redundant icons.",
    keyTakeaways: [
      "Never omit the alt attribute on <img>; use alt=\"\" for decorative visuals.",
      "Icons paired with visible text labels ('Download' + icon) should use alt=\"\".",
    ],
    sections: [
      {
        heading: "The Redundant Icon Rule",
        paragraphs: [
          "If a button says 'Settings' next to a gear icon, setting alt='gear' makes screen readers announce 'gear Settings button'. Setting alt='' keeps the announcement clean: 'Settings button'.",
        ],
      },
    ],
    wcagReferences: ["1.1.1 Non-text Content"],
    relatedToolSlugs: ["decorative-image-checker", "image-alt-text-checker"],
    relatedGuideSlugs: ["how-to-write-alt-text"],
    faqs: [{ question: "Does CSS background-image need alt=\"\"?", answer: "No, CSS background images are automatically ignored by screen readers, so only use them for purely decorative flourishes." }],
  },
  {
    slug: "heading-hierarchy-and-landmarks",
    title: "Heading Hierarchy & HTML5 Landmarks: Structuring Pages Cleanly",
    seoTitle: "Heading Hierarchy & Landmarks Guide — H1-H6 & <main>/<nav>",
    metaDescription:
      "Structure pages with clean H1–H6 heading outlines and HTML5 landmarks (<header>, <nav>, <main>, <aside>, <footer>) for effortless screen reader navigation.",
    category: "HTML & Semantics",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Combine logical H1–H6 headings with labeled landmarks so assistive technology users can scan any page in seconds.",
    keyTakeaways: [
      "Use one primary <h1> per page and nest <h2>–<h6> sequentially without skipping levels.",
      "Label multiple <nav> landmarks with concise aria-label values.",
    ],
    sections: [
      {
        heading: "Landmarks + Headings Together",
        paragraphs: [
          "Landmarks mark macro regions (<header>, <nav>, <main>, <footer>), while headings organize content inside them. Together they eliminate tedious linear tabbing.",
        ],
      },
    ],
    wcagReferences: ["1.3.1", "2.4.1", "2.4.6"],
    relatedToolSlugs: ["heading-structure-checker", "landmark-structure-checker", "accessible-navigation-checker"],
    relatedGuideSlugs: ["accessible-html"],
    faqs: [{ question: "Can I use CSS to make an <h2> look smaller than an <h3>?", answer: "Yes—visual styling and semantic heading level are independent; always choose heading tags by outline depth, not font size." }],
  },
  {
    slug: "accessible-forms-and-labels",
    title: "Accessible Forms & Labels: Error Handling, Hints & Autocomplete",
    seoTitle: "Accessible Forms Guide — Labels, aria-describedby & Errors",
    metaDescription:
      "Build conversion-friendly, WCAG-compliant forms with persistent <label> tags, aria-describedby help text, clear error alerts, and autocomplete tokens.",
    category: "HTML & Semantics",
    readingTimeMinutes: 6,
    updatedAt: "2026-11-15",
    summary: "Eliminate form friction with explicit <label> associations, non-disappearing instructions, and accessible inline validation.",
    keyTakeaways: [
      "Never replace <label> with placeholder text.",
      "Connect field hints and errors using aria-describedby and aria-invalid='true'.",
      "Add HTML autocomplete attributes for personal info fields (WCAG 1.3.5).",
    ],
    sections: [
      {
        heading: "Wiring Labels, Hints & Errors",
        paragraphs: [
          "When validation fails, show specific corrective text beside the field, mark aria-invalid='true', and announce summary feedback politely or move focus to an error summary.",
        ],
        codeExample: {
          label: "Complete Accessible Input",
          good: '<label for="email">Work email</label>\n<input id="email" type="email" autocomplete="email" aria-describedby="email-err" aria-invalid="true">\n<p id="email-err" role="alert">Enter a valid email like name@company.com.</p>',
        },
      },
    ],
    wcagReferences: ["1.3.1", "1.3.5", "3.3.1", "3.3.2", "3.3.3"],
    relatedToolSlugs: ["form-accessibility-checker", "label-association-checker", "accessible-form-generator"],
    relatedGuideSlugs: ["accessible-html", "mobile-form-usability"],
    faqs: [{ question: "Should error messages appear on blur or on submit?", answer: "Validating on submit (or gently on blur after leaving a field) avoids interrupting screen-reader users mid-typing." }],
  },
  {
    slug: "accessible-name-computation",
    title: "Accessible Name Computation (AccName): How Screen Readers Name Controls",
    seoTitle: "Accessible Name Computation Guide — AccName Precedence Rules",
    metaDescription:
      "Understand W3C AccName precedence (aria-labelledby, aria-label, <label>, alt, text content, title) and WCAG 2.5.3 Label in Name.",
    category: "ARIA & Engineering",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Learn how browsers compute every element's accessible name and why visible text must match aria-label.",
    keyTakeaways: [
      "aria-labelledby takes highest priority, followed by aria-label, host labels, inner text, and title.",
      "Always include visible text inside any overriding aria-label (WCAG 2.5.3).",
    ],
    sections: [
      {
        heading: "Why Precedence Surprises Developers",
        paragraphs: [
          "Adding aria-label='Learn more' to a button visibly reading 'Pricing' hides 'Pricing' from screen reader and voice-control users completely.",
        ],
      },
    ],
    wcagReferences: ["4.1.2 Name, Role, Value", "2.5.3 Label in Name"],
    relatedToolSlugs: ["accessible-name-checker", "missing-accessible-name-checker", "aria-label-validator"],
    relatedGuideSlugs: ["aria-attributes-explained"],
    faqs: [{ question: "What is the difference between Accessible Name and Accessible Description?", answer: "Name identifies what the control is ('Email', 'Submit'); Description adds secondary context via aria-describedby ('Must be 12+ characters')." }],
  },
  {
    slug: "aria-live-regions-guide",
    title: "ARIA Live Regions Guide: Polite vs. Assertive Status Announcements",
    seoTitle: "ARIA Live Regions Guide — role='status', role='alert' & WCAG 4.1.3",
    metaDescription:
      "Master WCAG 4.1.3 Status Messages using pre-mounted ARIA live regions without stealing keyboard focus.",
    category: "ARIA & Engineering",
    readingTimeMinutes: 5,
    updatedAt: "2026-11-15",
    summary: "Announce toast confirmations, search result counts, and form errors reliably across screen readers.",
    keyTakeaways: [
      "Mount the live region container in the DOM BEFORE injecting message text.",
      "Prefer role='status' / aria-live='polite' for confirmations; reserve role='alert' for urgent errors.",
    ],
    sections: [
      {
        heading: "Avoiding Silent Dynamic Updates",
        paragraphs: [
          "Single-page apps update cart counters and filter lists without reloading the page. A pre-mounted <div role='status' aria-live='polite'> makes those updates audible without moving focus.",
        ],
      },
    ],
    wcagReferences: ["4.1.3 Status Messages"],
    relatedToolSlugs: ["aria-live-region-tester", "aria-attribute-checker"],
    relatedGuideSlugs: ["aria-attributes-explained"],
    faqs: [{ question: "Why didn't my live region speak when mounted with React?", answer: "If the element with aria-live and its text mount in the exact same render, some screen readers miss the mutation. Keep the wrapper mounted and update text inside it." }],
  },
];
