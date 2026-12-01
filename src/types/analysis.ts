export type IssueSeverity = "critical" | "serious" | "moderate" | "minor" | "info";

export type VerificationType = "automated" | "assisted" | "manual-required";

export interface AccessibilityIssue {
  id: string;
  ruleId: string;
  title: string;
  description: string;
  whyItMatters: string;
  wcagCriteria: string[];
  severity: IssueSeverity;
  verification: VerificationType;
  elementSnippet?: string;
  selector?: string;
  suggestedFix: string;
  beforeCode?: string;
  afterCode?: string;
  humanReviewNote?: string;
}

export interface AnalysisSummary {
  toolSlug: string;
  toolName: string;
  timestamp: string;
  totalChecks: number;
  passedChecks: number;
  issueCount: number;
  bySeverity: Record<IssueSeverity, number>;
  automatedNote: string;
  issues: AccessibilityIssue[];
}

export interface TrackedIssue {
  id: string;
  title: string;
  pageOrComponent: string;
  wcagCriterion: string;
  severity: IssueSeverity;
  impactScore: number;
  frequencyScore: number;
  effortScore: number;
  status: "open" | "in-progress" | "resolved" | "wont-fix";
  notes: string;
  remediation: string;
  createdAt: string;
}
