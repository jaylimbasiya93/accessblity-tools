import type { MetadataRoute } from "next";
import { TOOLS } from "@/data/tools";
import { CATEGORIES } from "@/data/categories";
import { GUIDES } from "@/data/guides";
import { absoluteUrl } from "@/lib/seo/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = [
    "/",
    "/tools",
    "/categories",
    "/guides",
    "/wcag-2-2-guide",
    "/accessibility-checklist",
    "/developer-resources",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ].map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1.0 : 0.8,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: absoluteUrl(`/categories/${c.slug}`),
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const toolRoutes = TOOLS.map((t) => ({
    url: absoluteUrl(`/tools/${t.slug}`),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: t.popular ? 0.9 : 0.8,
  }));

  const guideRoutes = GUIDES.map((g) => ({
    url: absoluteUrl(`/guides/${g.slug}`),
    lastModified: new Date(g.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...toolRoutes, ...guideRoutes];
}
