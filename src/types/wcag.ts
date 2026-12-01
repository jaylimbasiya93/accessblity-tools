export type WcagPrinciple =
  | "Perceivable"
  | "Operable"
  | "Understandable"
  | "Robust";

export type WcagLevel = "A" | "AA" | "AAA";

export type WcagVersion = "2.0" | "2.1" | "2.2";

export type ChecklistStatus = "untested" | "pass" | "fail" | "na";

export interface WcagCriterion {
  id: string;
  number: string;
  title: string;
  level: WcagLevel;
  principle: WcagPrinciple;
  guideline: string;
  since: WcagVersion;
  summary: string;
  intent: string;
  howToTest: string;
  automatedCoverage: "partial" | "minimal" | "manual";
  quickRefUrl: string;
  relatedTools: string[];
}

export interface ChecklistItemState {
  status: ChecklistStatus;
  notes: string;
  updatedAt: string;
}
