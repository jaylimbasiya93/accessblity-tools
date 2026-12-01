import type { AccessibilityIssue, AnalysisSummary, IssueSeverity } from "@/types/analysis";

export type HtmlAnalysisFocus =
  | "all"
  | "semantic"
  | "headings"
  | "links"
  | "empty-links"
  | "buttons"
  | "forms"
  | "labels"
  | "inputs"
  | "tables"
  | "lang"
  | "landmarks"
  | "duplicate-ids"
  | "accessible-name"
  | "navigation"
  | "iframes"
  | "images"
  | "svg"
  | "aria-attributes"
  | "aria-roles"
  | "aria-labels"
  | "tabindex"
  | "focus-order";

export interface HeadingNode {
  level: number;
  text: string;
  skippedFrom?: number;
  empty: boolean;
}

export interface LandmarkNode {
  tag: string;
  role: string;
  label: string;
}

export interface FocusOrderNode {
  order: number;
  tag: string;
  accessibleName: string;
  tabindex: string | null;
  positiveTabindex: boolean;
  snippet: string;
}

export interface ImageNodeInfo {
  src: string;
  hasAlt: boolean;
  alt: string | null;
  isEmptyAlt: boolean;
  isDecorativeCandidate: boolean;
  widthAttr: string | null;
  heightAttr: string | null;
  snippet: string;
}

export interface SvgNodeInfo {
  hasTitle: boolean;
  titleText: string;
  hasDesc: boolean;
  descText: string;
  role: string | null;
  ariaHidden: string | null;
  ariaLabel: string | null;
  accessibleName: string;
  snippet: string;
}

export interface AccNameResult {
  tag: string;
  role: string;
  accessibleName: string;
  source: string;
  snippet: string;
}

export interface DomAnalysisOutput {
  summary: AnalysisSummary;
  headings: HeadingNode[];
  landmarks: LandmarkNode[];
  focusOrder: FocusOrderNode[];
  images: ImageNodeInfo[];
  svgs: SvgNodeInfo[];
  accNames: AccNameResult[];
  detectedLang: string | null;
  hasDoctype: boolean;
  hasMainLandmark: boolean;
  suggestedImprovedHtml: string;
}

const VALID_ARIA_ROLES = new Set([
  "alert", "alertdialog", "application", "article", "banner", "blockquote", "button",
  "caption", "cell", "checkbox", "code", "columnheader", "combobox", "complementary",
  "contentinfo", "definition", "deletion", "dialog", "directory", "document", "emphasis",
  "feed", "figure", "form", "generic", "grid", "gridcell", "group", "heading", "img",
  "insertion", "link", "list", "listbox", "listitem", "log", "main", "mark", "marquee",
  "math", "menu", "menubar", "menuitem", "menuitemcheckbox", "menuitemradio", "meter",
  "navigation", "none", "note", "option", "paragraph", "presentation", "progressbar",
  "radio", "radiogroup", "region", "row", "rowgroup", "rowheader", "scrollbar", "search",
  "searchbox", "separator", "slider", "spinbutton", "status", "strong", "subscript",
  "superscript", "switch", "tab", "table", "tablist", "tabpanel", "term", "textbox",
  "time", "timer", "toolbar", "tooltip", "tree", "treegrid", "treeitem",
]);

const VALID_ARIA_ATTRIBUTES = new Set([
  "aria-activedescendant", "aria-atomic", "aria-autocomplete", "aria-braillelabel",
  "aria-brailleroledescription", "aria-busy", "aria-checked", "aria-colcount",
  "aria-colindex", "aria-colindextext", "aria-colspan", "aria-controls", "aria-current",
  "aria-describedby", "aria-description", "aria-details", "aria-disabled", "aria-dropeffect",
  "aria-errormessage", "aria-expanded", "aria-flowto", "aria-grabbed", "aria-haspopup",
  "aria-hidden", "aria-invalid", "aria-keyshortcuts", "aria-label", "aria-labelledby",
  "aria-level", "aria-live", "aria-modal", "aria-multiline", "aria-multiselectable",
  "aria-orientation", "aria-owns", "aria-placeholder", "aria-posinset", "aria-pressed",
  "aria-readonly", "aria-relevant", "aria-required", "aria-roledescription",
  "aria-rowcount", "aria-rowindex", "aria-rowindextext", "aria-rowspan", "aria-selected",
  "aria-setsize", "aria-sort", "aria-valuemax", "aria-valuemin", "aria-valuenow",
  "aria-valuetext",
]);

function truncateSnippet(el: Element): string {
  const html = el.outerHTML.replace(/\s+/g, " ").trim();
  return html.length > 180 ? `${html.slice(0, 177)}...` : html;
}

export function computeAccessibleName(
  el: Element,
  doc: Document
): { name: string; source: string } {
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const parts = labelledBy
      .split(/\s+/)
      .map((id) => doc.getElementById(id)?.textContent?.trim() ?? "")
      .filter(Boolean);
    if (parts.length > 0) {
      return { name: parts.join(" "), source: "aria-labelledby" };
    }
  }

  const ariaLabel = el.getAttribute("aria-label")?.trim();
  if (ariaLabel) {
    return { name: ariaLabel, source: "aria-label" };
  }

  const tag = el.tagName.toLowerCase();

  if (tag === "img") {
    const alt = el.getAttribute("alt");
    if (alt !== null) {
      return { name: alt.trim(), source: alt === "" ? "empty alt=\"\" (decorative)" : "alt attribute" };
    }
  }

  if (tag === "svg") {
    const titleEl = el.querySelector(":scope > title");
    if (titleEl?.textContent?.trim()) {
      return { name: titleEl.textContent.trim(), source: "<title> element" };
    }
  }

  if (tag === "input" || tag === "select" || tag === "textarea") {
    const id = el.getAttribute("id");
    if (id) {
      const explicitLabel = doc.querySelector(`label[for="${CSS.escape(id)}"]`);
      if (explicitLabel?.textContent?.trim()) {
        return { name: explicitLabel.textContent.trim(), source: "<label for>" };
      }
    }
    const parentLabel = el.closest("label");
    if (parentLabel) {
      const clone = parentLabel.cloneNode(true) as Element;
      clone.querySelectorAll("input, select, textarea").forEach((c) => c.remove());
      const labelText = clone.textContent?.trim() ?? "";
      if (labelText) return { name: labelText, source: "wrapping <label>" };
    }
    if (tag === "input") {
      const inputType = (el.getAttribute("type") ?? "text").toLowerCase();
      if (["submit", "button", "reset"].includes(inputType)) {
        const val = el.getAttribute("value")?.trim();
        if (val) return { name: val, source: "value attribute" };
      }
      if (inputType === "image") {
        const alt = el.getAttribute("alt")?.trim();
        if (alt) return { name: alt, source: "alt attribute" };
      }
    }
  }

  // Subtree text including img alt text inside links/buttons
  let subtreeText = "";
  const walker = doc.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.currentNode;
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      subtreeText += ` ${node.textContent ?? ""}`;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const nodeEl = node as Element;
      if (nodeEl !== el && nodeEl.getAttribute("aria-hidden") === "true") {
        // skip subtree conceptually for aria-hidden
        node = walker.nextSibling();
        continue;
      }
      if (nodeEl.tagName.toLowerCase() === "img") {
        const alt = nodeEl.getAttribute("alt");
        if (alt) subtreeText += ` ${alt}`;
      }
    }
    node = walker.nextNode();
  }
  const normalizedText = subtreeText.replace(/\s+/g, " ").trim();
  if (normalizedText) {
    return { name: normalizedText, source: "text content" };
  }

  const titleAttr = el.getAttribute("title")?.trim();
  if (titleAttr) {
    return { name: titleAttr, source: "title attribute" };
  }

  return { name: "", source: "none" };
}

function getImplicitRole(el: Element): string {
  const explicit = el.getAttribute("role");
  if (explicit) return explicit.split(/\s+/)[0] ?? "";
  const tag = el.tagName.toLowerCase();
  const map: Record<string, string> = {
    a: el.hasAttribute("href") ? "link" : "generic",
    button: "button",
    header: "banner",
    nav: "navigation",
    main: "main",
    aside: "complementary",
    footer: "contentinfo",
    section: "region",
    article: "article",
    h1: "heading",
    h2: "heading",
    h3: "heading",
    h4: "heading",
    h5: "heading",
    h6: "heading",
    img: el.getAttribute("alt") === "" ? "presentation" : "img",
    table: "table",
    th: "columnheader",
    ul: "list",
    ol: "list",
    li: "listitem",
    select: "combobox",
    textarea: "textbox",
  };
  if (tag === "input") {
    const type = (el.getAttribute("type") ?? "text").toLowerCase();
    if (type === "checkbox") return "checkbox";
    if (type === "radio") return "radio";
    if (["button", "submit", "reset"].includes(type)) return "button";
    return "textbox";
  }
  return map[tag] ?? "generic";
}

function makeCounts(issues: AccessibilityIssue[]): Record<IssueSeverity, number> {
  const counts: Record<IssueSeverity, number> = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
    info: 0,
  };
  for (const i of issues) {
    counts[i.severity] += 1;
  }
  return counts;
}

export function analyzeHtmlDocument(
  rawHtml: string,
  toolSlug: string,
  toolName: string,
  focus: HtmlAnalysisFocus = "all"
): DomAnalysisOutput {
  const parser = new DOMParser();
  const isFullDoc = /<\s*(?:!doctype|html|head|body)\b/i.test(rawHtml);
  const doc = parser.parseFromString(rawHtml, "text/html");
  const issues: AccessibilityIssue[] = [];
  let checksRun = 0;

  const shouldRun = (cat: HtmlAnalysisFocus) => focus === "all" || focus === cat;
  let seq = 1;
  const pushIssue = (partial: Omit<AccessibilityIssue, "id">) => {
    issues.push({ id: `issue-${seq++}`, ...partial });
  };

  // 1. Language check
  const detectedLang = doc.documentElement.getAttribute("lang")?.trim() ?? null;
  if (shouldRun("lang") || (focus === "all" && isFullDoc)) {
    checksRun++;
    if (!detectedLang) {
      pushIssue({
        ruleId: "html-has-lang",
        title: "Missing or empty lang attribute on <html>",
        description: isFullDoc
          ? "The root <html> element does not declare a valid language via the lang attribute."
          : "No root <html lang=\"...\"> declaration was found (if inspecting a full page, ensure <html lang=\"en\"> is set).",
        whyItMatters:
          "Screen readers need the page language to select the correct speech synthesizer pronunciation rules and braille tables.",
        wcagCriteria: ["3.1.1 Language of Page (A)"],
        severity: isFullDoc ? "serious" : "info",
        verification: "automated",
        suggestedFix: 'Add a valid BCP 47 language code to the root element, such as <html lang="en">.',
        beforeCode: "<html>",
        afterCode: '<html lang="en">',
      });
    } else if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(detectedLang)) {
      pushIssue({
        ruleId: "valid-lang",
        title: `Questionable language subtag "${detectedLang}"`,
        description: "The lang attribute value does not match standard BCP 47 syntax.",
        whyItMatters: "Invalid language codes may be ignored by assistive technologies.",
        wcagCriteria: ["3.1.1 Language of Page (A)"],
        severity: "moderate",
        verification: "assisted",
        suggestedFix: 'Use a standard ISO 639-1/BCP 47 tag like "en", "en-US", "es", or "fr".',
        beforeCode: `<html lang="${detectedLang}">`,
        afterCode: '<html lang="en">',
      });
    }
  }

  // 2. Headings
  const headingEls = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"));
  const headings: HeadingNode[] = [];
  let prevLevel = 0;
  let h1Count = 0;

  for (const h of headingEls) {
    const level = Number(h.tagName.slice(1));
    const text = h.textContent?.replace(/\s+/g, " ").trim() ?? "";
    const empty = text.length === 0;
    const skippedFrom = prevLevel > 0 && level > prevLevel + 1 ? prevLevel : undefined;
    if (level === 1) h1Count++;
    headings.push({ level, text: text || "(Empty heading)", skippedFrom, empty });

    if (shouldRun("headings")) {
      checksRun++;
      if (empty) {
        pushIssue({
          ruleId: "empty-heading",
          title: `Empty <h${level}> heading element`,
          description: `An <h${level}> tag has no visible text or accessible content.`,
          whyItMatters: "Screen reader users navigate by headings; empty headings create confusing silent stops.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)", "2.4.6 Headings and Labels (AA)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: truncateSnippet(h),
          suggestedFix: "Add descriptive heading text or remove the empty heading tag.",
          beforeCode: `<h${level}></h${level}>`,
          afterCode: `<h${level}>Section Title</h${level}>`,
        });
      }
      if (skippedFrom !== undefined) {
        pushIssue({
          ruleId: "heading-order",
          title: `Skipped heading level: <h${skippedFrom}> to <h${level}>`,
          description: `Heading hierarchy jumps from <h${skippedFrom}> directly to <h${level}> without an intermediate <h${skippedFrom + 1}>.`,
          whyItMatters: "Consistent descending heading levels communicate document outline structure clearly to assistive technology users.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)"],
          severity: "moderate",
          verification: "assisted",
          elementSnippet: truncateSnippet(h),
          suggestedFix: `Use <h${skippedFrom + 1}> here or adjust preceding headings to maintain sequential levels.`,
          beforeCode: `<h${level}>${text}</h${level}>`,
          afterCode: `<h${skippedFrom + 1}>${text}</h${skippedFrom + 1}>`,
        });
      }
    }
    prevLevel = level;
  }

  if (shouldRun("headings") && headingEls.length > 0 && h1Count === 0) {
    checksRun++;
    pushIssue({
      ruleId: "page-has-heading-one",
      title: "No <h1> heading found in markup",
      description: "The analyzed markup contains headings, but none are <h1>.",
      whyItMatters: "A primary <h1> helps users immediately identify the main topic of the page or view.",
      wcagCriteria: ["1.3.1 Info and Relationships (A)", "2.4.6 Headings and Labels (AA)"],
      severity: "moderate",
      verification: "assisted",
      suggestedFix: "Ensure the main title of the page uses a single primary <h1>.",
    });
  }

  // 3. Landmarks & Navigation & Semantic HTML
  const landmarkEls = Array.from(
    doc.querySelectorAll(
      'header, nav, main, aside, footer, [role="banner"], [role="navigation"], [role="main"], [role="complementary"], [role="contentinfo"], [role="search"], [role="region"][aria-label], [role="region"][aria-labelledby]'
    )
  );
  const landmarks: LandmarkNode[] = landmarkEls.map((el) => ({
    tag: el.tagName.toLowerCase(),
    role: getImplicitRole(el),
    label: computeAccessibleName(el, doc).name,
  }));
  const hasMainLandmark = landmarks.some((l) => l.role === "main");

  if (shouldRun("landmarks") || shouldRun("semantic")) {
    checksRun++;
    if (!hasMainLandmark && doc.body && doc.body.children.length > 0) {
      pushIssue({
        ruleId: "landmark-one-main",
        title: "Missing <main> landmark region",
        description: "The markup does not contain a <main> element or role=\"main\".",
        whyItMatters: "Screen reader users jump directly to the <main> landmark to skip repeated headers and navigation.",
        wcagCriteria: ["1.3.1 Info and Relationships (A)", "2.4.1 Bypass Blocks (A)"],
        severity: "moderate",
        verification: "automated",
        suggestedFix: "Wrap the primary page content inside a <main> element.",
        beforeCode: '<div class="content">...</div>',
        afterCode: "<main>...</main>",
      });
    }
  }

  if (shouldRun("semantic") || shouldRun("buttons")) {
    const clickableDivs = Array.from(
      doc.querySelectorAll("div[onclick], span[onclick], div[ng-click], span[ng-click]")
    );
    for (const el of clickableDivs) {
      checksRun++;
      pushIssue({
        ruleId: "non-native-clickable",
        title: `Interactive click handler on non-semantic <${el.tagName.toLowerCase()}>`,
        description: "A <div> or <span> is wired for click interaction instead of a native <button> or <a>.",
        whyItMatters: "Generic containers lack keyboard focusability, Space/Enter activation, and semantic roles.",
        wcagCriteria: ["2.1.1 Keyboard (A)", "4.1.2 Name, Role, Value (A)"],
        severity: "critical",
        verification: "automated",
        elementSnippet: truncateSnippet(el),
        suggestedFix: 'Replace with a native <button type="button"> element.',
        beforeCode: truncateSnippet(el),
        afterCode: `<button type="button">${el.textContent?.trim() || "Action"}</button>`,
      });
    }
  }

  // 4. Links & Empty links & Navigation
  const links = Array.from(doc.querySelectorAll("a"));
  if (shouldRun("links") || shouldRun("empty-links") || shouldRun("navigation") || shouldRun("accessible-name")) {
    for (const a of links) {
      checksRun++;
      const acc = computeAccessibleName(a, doc);
      const href = a.getAttribute("href");
      if (!acc.name) {
        pushIssue({
          ruleId: "link-name",
          title: "Empty link with no accessible name",
          description: "An <a> element has no text content, image alt text, aria-label, or aria-labelledby.",
          whyItMatters: "Screen readers announce only 'link' with no indication of where it navigates.",
          wcagCriteria: ["2.4.4 Link Purpose (In Context) (A)", "4.1.2 Name, Role, Value (A)"],
          severity: "critical",
          verification: "automated",
          elementSnippet: truncateSnippet(a),
          suggestedFix: "Add descriptive visible link text or an aria-label for icon-only links.",
          beforeCode: '<a href="/settings"><svg>...</svg></a>',
          afterCode: '<a href="/settings" aria-label="Account settings"><svg aria-hidden="true">...</svg></a>',
        });
      } else if (/^(click here|read more|more|learn more|here|link)$/i.test(acc.name.trim())) {
        if (shouldRun("links") || shouldRun("navigation")) {
          pushIssue({
            ruleId: "generic-link-text",
            title: `Ambiguous link text: "${acc.name}"`,
            description: "Link text is generic and relies on surrounding visual context to make sense.",
            whyItMatters: "Users browsing a screen reader's Links List hear 'Read more' repeatedly without knowing the destination.",
            wcagCriteria: ["2.4.4 Link Purpose (In Context) (A)"],
            severity: "moderate",
            verification: "assisted",
            elementSnippet: truncateSnippet(a),
            suggestedFix: "Make the link text self-explanatory (e.g., 'Read the WCAG 2.2 checklist guide').",
            humanReviewNote: "Verify whether programmatic context (same paragraph/list item) sufficiently clarifies purpose.",
          });
        }
      }
      if ((shouldRun("links") || shouldRun("navigation")) && (href === null || href === "#" || href.startsWith("javascript:"))) {
        pushIssue({
          ruleId: "link-href-usage",
          title: `Link uses "${href ?? "missing href"}"`,
          description: "An <a> element acts like a button or placeholder instead of navigating to a valid URL.",
          whyItMatters: "Links without valid href values confuse users expecting navigation and may not be keyboard-focusable.",
          wcagCriteria: ["4.1.2 Name, Role, Value (A)"],
          severity: "minor",
          verification: "assisted",
          elementSnippet: truncateSnippet(a),
          suggestedFix: "Use a <button type='button'> for in-page actions, or supply a valid destination href.",
        });
      }
    }
  }

  if (shouldRun("navigation")) {
    const navEls = Array.from(doc.querySelectorAll('nav, [role="navigation"]'));
    checksRun++;
    if (navEls.length > 1) {
      for (const nav of navEls) {
        const name = computeAccessibleName(nav, doc).name;
        if (!name) {
          pushIssue({
            ruleId: "nav-landmark-label",
            title: "Multiple <nav> landmarks without distinguishing aria-label",
            description: "When a page has more than one navigation landmark, each should have a unique label.",
            whyItMatters: "Screen reader landmark menus display 'navigation' multiple times unless labeled (e.g., 'Primary', 'Footer').",
            wcagCriteria: ["1.3.1 Info and Relationships (A)", "2.4.1 Bypass Blocks (A)"],
            severity: "moderate",
            verification: "automated",
            elementSnippet: truncateSnippet(nav),
            suggestedFix: 'Add aria-label="Main navigation" or aria-labelledby to distinguish each <nav>.',
            beforeCode: "<nav>...</nav>",
            afterCode: '<nav aria-label="Primary navigation">...</nav>',
          });
        }
      }
    }
  }

  // 5. Buttons
  const buttons = Array.from(doc.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]'));
  if (shouldRun("buttons") || shouldRun("accessible-name")) {
    for (const btn of buttons) {
      checksRun++;
      const acc = computeAccessibleName(btn, doc);
      if (!acc.name) {
        pushIssue({
          ruleId: "button-name",
          title: "Button has no accessible name",
          description: "A button element has no visible text, aria-label, aria-labelledby, or value.",
          whyItMatters: "Screen readers announce 'button' without telling the user what activating it will do.",
          wcagCriteria: ["4.1.2 Name, Role, Value (A)"],
          severity: "critical",
          verification: "automated",
          elementSnippet: truncateSnippet(btn),
          suggestedFix: "Provide visible button text or an aria-label attribute on icon-only buttons.",
          beforeCode: "<button><svg>...</svg></button>",
          afterCode: '<button type="button" aria-label="Close dialog"><svg aria-hidden="true">...</svg></button>',
        });
      }
    }
  }

  // 6. Forms, Labels, Inputs
  const formControls = Array.from(doc.querySelectorAll("input, select, textarea"));
  if (shouldRun("forms") || shouldRun("labels") || shouldRun("inputs") || shouldRun("accessible-name")) {
    for (const ctrl of formControls) {
      const type = (ctrl.getAttribute("type") ?? "text").toLowerCase();
      if (["hidden", "submit", "button", "reset", "image"].includes(type)) continue;
      checksRun++;
      const acc = computeAccessibleName(ctrl, doc);
      const placeholder = ctrl.getAttribute("placeholder");
      if (!acc.name) {
        pushIssue({
          ruleId: "label",
          title: `Form <${ctrl.tagName.toLowerCase()}> has no associated label`,
          description: placeholder
            ? `Control only has placeholder="${placeholder}" without a programmatic <label>, aria-label, or aria-labelledby.`
            : "Form control is missing a programmatic label.",
          whyItMatters: "Placeholders disappear on focus and are not reliably exposed as accessible labels across assistive tools.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)", "3.3.2 Labels or Instructions (A)", "4.1.2 Name, Role, Value (A)"],
          severity: "critical",
          verification: "automated",
          elementSnippet: truncateSnippet(ctrl),
          suggestedFix: "Associate a persistent <label for=\"id\"> element with a matching id on the input.",
          beforeCode: `<input type="${type}" placeholder="${placeholder ?? "Email"}" />`,
          afterCode: `<label for="field-email">Email address</label>\n<input id="field-email" type="${type}" />`,
        });
      }
    }
  }

  // 7. Tables
  const tables = Array.from(doc.querySelectorAll("table"));
  if (shouldRun("tables") || shouldRun("semantic")) {
    for (const tbl of tables) {
      checksRun++;
      const role = tbl.getAttribute("role");
      if (role === "presentation" || role === "none") continue;
      const ths = tbl.querySelectorAll("th");
      const caption = tbl.querySelector("caption");
      if (ths.length === 0) {
        pushIssue({
          ruleId: "table-headers",
          title: "Data <table> has no <th> header cells",
          description: "A table element lacks <th> elements to define column or row headers.",
          whyItMatters: "Screen readers announce cell coordinates alongside headers; without <th>, tabular data becomes disorienting.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: truncateSnippet(tbl),
          suggestedFix: 'Use <th scope="col"> for column headers and <th scope="row"> for row headers inside <thead>/<tbody>.',
        });
      }
      if (!caption && !tbl.getAttribute("aria-label") && !tbl.getAttribute("aria-labelledby")) {
        pushIssue({
          ruleId: "table-caption",
          title: "Table missing <caption> or accessible table name",
          description: "The table does not have a <caption>, aria-label, or aria-labelledby.",
          whyItMatters: "Table captions help users understand the table's subject before navigating row by row.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)"],
          severity: "minor",
          verification: "assisted",
          elementSnippet: truncateSnippet(tbl),
          suggestedFix: "Add a concise <caption> element as the first child of <table>.",
        });
      }
    }
  }

  // 8. Duplicate IDs
  const allWithId = Array.from(doc.querySelectorAll("[id]"));
  const idMap = new Map<string, Element[]>();
  for (const el of allWithId) {
    const id = el.getAttribute("id") ?? "";
    if (!id) continue;
    const list = idMap.get(id) ?? [];
    list.push(el);
    idMap.set(id, list);
  }
  if (shouldRun("duplicate-ids") || shouldRun("forms") || shouldRun("labels")) {
    for (const [id, els] of idMap.entries()) {
      checksRun++;
      if (els.length > 1) {
        pushIssue({
          ruleId: "duplicate-id",
          title: `Duplicate id="${id}" (${els.length} occurrences)`,
          description: `The id "${id}" appears ${els.length} times in the document.`,
          whyItMatters: "Duplicate IDs break <label for>, aria-labelledby, aria-describedby, and skip-link targets.",
          wcagCriteria: ["1.3.1 Info and Relationships (A)", "4.1.2 Name, Role, Value (A)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: els[0] ? truncateSnippet(els[0]) : undefined,
          suggestedFix: `Ensure every id attribute is unique across the entire DOM (rename duplicates of "${id}").`,
        });
      }
    }
  }

  // 9. Iframes
  const iframes = Array.from(doc.querySelectorAll("iframe"));
  if (shouldRun("iframes")) {
    for (const frame of iframes) {
      checksRun++;
      const title = frame.getAttribute("title")?.trim();
      const ariaLabel = frame.getAttribute("aria-label")?.trim();
      const ariaHidden = frame.getAttribute("aria-hidden") === "true";
      if (!ariaHidden && !title && !ariaLabel) {
        pushIssue({
          ruleId: "frame-title",
          title: "<iframe> missing descriptive title attribute",
          description: "An <iframe> element has no title or aria-label attribute.",
          whyItMatters: "Screen reader frame navigation lists rely on the iframe title to describe embedded content.",
          wcagCriteria: ["2.4.1 Bypass Blocks (A)", "4.1.2 Name, Role, Value (A)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: truncateSnippet(frame),
          suggestedFix: 'Add a concise title attribute describing the embedded frame, e.g., title="Interactive map".',
          beforeCode: truncateSnippet(frame),
          afterCode: '<iframe src="..." title="Embedded video player"></iframe>',
        });
      }
    }
  }

  // 10. Images & SVGs
  const imgEls = Array.from(doc.querySelectorAll("img"));
  const images: ImageNodeInfo[] = imgEls.map((img) => {
    const hasAlt = img.hasAttribute("alt");
    const alt = img.getAttribute("alt");
    const isEmptyAlt = hasAlt && alt === "";
    return {
      src: img.getAttribute("src") ?? "(no src)",
      hasAlt,
      alt,
      isEmptyAlt,
      isDecorativeCandidate: isEmptyAlt || img.getAttribute("role") === "presentation" || img.getAttribute("aria-hidden") === "true",
      widthAttr: img.getAttribute("width"),
      heightAttr: img.getAttribute("height"),
      snippet: truncateSnippet(img),
    };
  });

  if (shouldRun("images")) {
    for (const imgInfo of images) {
      checksRun++;
      if (!imgInfo.hasAlt) {
        pushIssue({
          ruleId: "image-alt",
          title: "Image missing alt attribute",
          description: `An <img> element (${imgInfo.src}) has no alt attribute.`,
          whyItMatters: "Without an alt attribute, screen readers often read the raw file path or URL aloud.",
          wcagCriteria: ["1.1.1 Non-text Content (A)"],
          severity: "critical",
          verification: "automated",
          elementSnippet: imgInfo.snippet,
          suggestedFix: 'Add a concise descriptive alt="..." if informative, or alt="" if purely decorative.',
          beforeCode: '<img src="chart.png">',
          afterCode: '<img src="chart.png" alt="Quarterly sales increased 18% in Q3">',
        });
      } else if (imgInfo.alt && /\.(png|jpe?g|gif|webp|svg)$/i.test(imgInfo.alt.trim())) {
        pushIssue({
          ruleId: "alt-filename",
          title: `Alt text looks like a filename: "${imgInfo.alt}"`,
          description: "The alt attribute appears to contain a raw file name instead of a meaningful description.",
          whyItMatters: "Filenames rarely convey the visual purpose of an image.",
          wcagCriteria: ["1.1.1 Non-text Content (A)"],
          severity: "moderate",
          verification: "assisted",
          elementSnippet: imgInfo.snippet,
          suggestedFix: "Replace the filename with a concise description of the image's meaning in context.",
          humanReviewNote: "Human judgment is required to verify whether alt text accurately matches the image context.",
        });
      }
    }
  }

  const svgEls = Array.from(doc.querySelectorAll("svg"));
  const svgs: SvgNodeInfo[] = svgEls.map((svg) => {
    const titleEl = svg.querySelector(":scope > title");
    const descEl = svg.querySelector(":scope > desc");
    const acc = computeAccessibleName(svg, doc);
    return {
      hasTitle: Boolean(titleEl && titleEl.textContent?.trim()),
      titleText: titleEl?.textContent?.trim() ?? "",
      hasDesc: Boolean(descEl && descEl.textContent?.trim()),
      descText: descEl?.textContent?.trim() ?? "",
      role: svg.getAttribute("role"),
      ariaHidden: svg.getAttribute("aria-hidden"),
      ariaLabel: svg.getAttribute("aria-label"),
      accessibleName: acc.name,
      snippet: truncateSnippet(svg),
    };
  });

  if (shouldRun("svg")) {
    for (const svgInfo of svgs) {
      checksRun++;
      if (svgInfo.ariaHidden !== "true" && !svgInfo.accessibleName) {
        pushIssue({
          ruleId: "svg-img-alt",
          title: "Inline <svg> lacks accessible name or aria-hidden='true'",
          description: "An inline <svg> is exposed to assistive technology without a <title>, aria-label, or aria-hidden='true'.",
          whyItMatters: "Unlabeled SVGs may be skipped silently or announced as raw graphic paths.",
          wcagCriteria: ["1.1.1 Non-text Content (A)", "4.1.2 Name, Role, Value (A)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: svgInfo.snippet,
          suggestedFix: 'For decorative icons add aria-hidden="true"; for meaningful graphics add role="img" and <title>...</title> or aria-label.',
          beforeCode: "<svg viewBox=\"0 0 24 24\">...</svg>",
          afterCode: '<svg role="img" aria-labelledby="icon-title" viewBox="0 0 24 24"><title id="icon-title">Download PDF</title>...</svg>',
        });
      }
    }
  }

  // 11. ARIA roles, attributes, labels
  const allElements = Array.from(doc.body ? doc.body.querySelectorAll("*") : doc.querySelectorAll("*"));
  if (shouldRun("aria-roles") || shouldRun("aria-attributes") || shouldRun("aria-labels")) {
    for (const el of allElements) {
      const roleAttr = el.getAttribute("role");
      if (roleAttr && (shouldRun("aria-roles") || shouldRun("aria-attributes"))) {
        checksRun++;
        const roles = roleAttr.trim().split(/\s+/);
        for (const r of roles) {
          if (!VALID_ARIA_ROLES.has(r)) {
            pushIssue({
              ruleId: "aria-roles",
              title: `Invalid ARIA role="${r}"`,
              description: `"${r}" is not a valid WAI-ARIA 1.2 role.`,
              whyItMatters: "Unknown roles are ignored by screen readers and fall back to generic element semantics.",
              wcagCriteria: ["4.1.2 Name, Role, Value (A)"],
              severity: "serious",
              verification: "automated",
              elementSnippet: truncateSnippet(el),
              suggestedFix: "Use a valid WAI-ARIA role or preferably a native semantic HTML element.",
            });
          }
        }
      }

      if (shouldRun("aria-attributes") || shouldRun("aria-labels")) {
        for (const attr of Array.from(el.attributes)) {
          if (attr.name.startsWith("aria-")) {
            checksRun++;
            if (!VALID_ARIA_ATTRIBUTES.has(attr.name)) {
              pushIssue({
                ruleId: "aria-valid-attr",
                title: `Unrecognized ARIA attribute "${attr.name}"`,
                description: `"${attr.name}" is not a standard WAI-ARIA 1.2 attribute.`,
                whyItMatters: "Misspelled or non-standard ARIA attributes have no effect in assistive technologies.",
                wcagCriteria: ["4.1.2 Name, Role, Value (A)"],
                severity: "serious",
                verification: "automated",
                elementSnippet: truncateSnippet(el),
                suggestedFix: `Check spelling of "${attr.name}" against standard WAI-ARIA attributes.`,
              });
            }
            if ((attr.name === "aria-labelledby" || attr.name === "aria-describedby") && attr.value.trim()) {
              const ids = attr.value.trim().split(/\s+/);
              for (const refId of ids) {
                if (!doc.getElementById(refId)) {
                  pushIssue({
                    ruleId: "aria-broken-idref",
                    title: `${attr.name} references missing id="${refId}"`,
                    description: `Element points to #${refId}, which does not exist in the analyzed DOM.`,
                    whyItMatters: "Broken ID references leave controls without accessible names or descriptions.",
                    wcagCriteria: ["1.3.1 Info and Relationships (A)", "4.1.2 Name, Role, Value (A)"],
                    severity: "serious",
                    verification: "automated",
                    elementSnippet: truncateSnippet(el),
                    suggestedFix: `Ensure an element with id="${refId}" exists or update the ${attr.name} reference.`,
                  });
                }
              }
            }
          }
        }
      }
    }
  }

  // 12. Tabindex & Focus order
  const focusableSelector =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [tabindex]:not([tabindex="-1"])';
  const focusableEls = Array.from(doc.querySelectorAll(focusableSelector));
  const focusOrder: FocusOrderNode[] = focusableEls.map((el, idx) => {
    const ti = el.getAttribute("tabindex");
    const num = ti !== null ? Number(ti) : 0;
    return {
      order: idx + 1,
      tag: el.tagName.toLowerCase(),
      accessibleName: computeAccessibleName(el, doc).name || "(No accessible name)",
      tabindex: ti,
      positiveTabindex: !Number.isNaN(num) && num > 0,
      snippet: truncateSnippet(el),
    };
  });

  if (shouldRun("tabindex") || shouldRun("focus-order")) {
    const allTabindex = Array.from(doc.querySelectorAll("[tabindex]"));
    for (const el of allTabindex) {
      checksRun++;
      const val = Number(el.getAttribute("tabindex"));
      if (!Number.isNaN(val) && val > 0) {
        pushIssue({
          ruleId: "tabindex",
          title: `Positive tabindex="${val}" disrupts natural focus order`,
          description: "Using tabindex greater than 0 forces elements out of logical DOM sequence.",
          whyItMatters: "Keyboard users expect Tab order to follow visual reading flow; positive tabindex values are fragile and disorienting.",
          wcagCriteria: ["2.4.3 Focus Order (A)"],
          severity: "serious",
          verification: "automated",
          elementSnippet: truncateSnippet(el),
          suggestedFix: 'Use tabindex="0" (or a native <button>/<a>) and place the element in logical DOM order.',
          beforeCode: `<button tabindex="${val}">Next</button>`,
          afterCode: "<button>Next</button>",
        });
      }
    }
  }

  // 13. Accessible Names collection for interactive elements
  const interactiveEls = Array.from(
    doc.querySelectorAll('a, button, input:not([type="hidden"]), select, textarea, img, svg, [role]')
  ).slice(0, 60);
  const accNames: AccNameResult[] = interactiveEls.map((el) => {
    const acc = computeAccessibleName(el, doc);
    return {
      tag: el.tagName.toLowerCase(),
      role: getImplicitRole(el),
      accessibleName: acc.name,
      source: acc.source,
      snippet: truncateSnippet(el),
    };
  });

  // Build deterministic suggestedImprovedHtml preview
  const cloned = doc.cloneNode(true) as Document;
  if (!cloned.documentElement.getAttribute("lang")) {
    cloned.documentElement.setAttribute("lang", "en");
  }
  cloned.querySelectorAll("img:not([alt])").forEach((img) => {
    img.setAttribute("alt", "TODO: concise description of image");
  });
  cloned.querySelectorAll("iframe:not([title]):not([aria-label])").forEach((frame) => {
    frame.setAttribute("title", "Embedded content frame");
  });
  cloned.querySelectorAll("[tabindex]").forEach((el) => {
    if (Number(el.getAttribute("tabindex")) > 0) el.setAttribute("tabindex", "0");
  });
  const suggestedImprovedHtml = isFullDoc
    ? `<!DOCTYPE html>\n${cloned.documentElement.outerHTML}`
    : cloned.body.innerHTML;

  const summary: AnalysisSummary = {
    toolSlug,
    toolName,
    timestamp: new Date().toISOString(),
    totalChecks: Math.max(checksRun, 1),
    passedChecks: Math.max(0, Math.max(checksRun, 1) - issues.length),
    issueCount: issues.length,
    bySeverity: makeCounts(issues),
    automatedNote:
      "Local DOM inspection checks structural markup patterns. Automated checks cannot evaluate visual contrast across stylesheets, full keyboard flows, or whether text alternatives accurately describe meaning.",
    issues,
  };

  return {
    summary,
    headings,
    landmarks,
    focusOrder,
    images,
    svgs,
    accNames,
    detectedLang,
    hasDoctype: /<!doctype\s+html/i.test(rawHtml),
    hasMainLandmark,
    suggestedImprovedHtml,
  };
}
