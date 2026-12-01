import type { GuideDefinition } from "@/types/guides";
import { GUIDES_PART_1 } from "./guides-part1";
import { GUIDES_PART_2 } from "./guides-part2";

export const GUIDES: GuideDefinition[] = [...GUIDES_PART_1, ...GUIDES_PART_2];

export const GUIDE_MAP: Record<string, GuideDefinition> = Object.fromEntries(
  GUIDES.map((g) => [g.slug, g])
);

export function getGuidesBySlugs(slugs: string[]): GuideDefinition[] {
  return slugs
    .map((s) => GUIDE_MAP[s])
    .filter((g): g is GuideDefinition => Boolean(g));
}
