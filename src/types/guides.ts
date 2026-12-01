export interface GuideSection {
  heading: string;
  paragraphs: string[];
  codeExample?: {
    label: string;
    bad?: string;
    good: string;
  };
  bulletPoints?: string[];
}

export interface GuideDefinition {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: string;
  readingTimeMinutes: number;
  updatedAt: string;
  summary: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  wcagReferences: string[];
  relatedToolSlugs: string[];
  relatedGuideSlugs: string[];
  faqs: { question: string; answer: string }[];
}
