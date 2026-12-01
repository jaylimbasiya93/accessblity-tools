"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, Search, Star } from "lucide-react";
import { TOOLS, TOOL_MAP, searchTools } from "@/data/tools";
import { CATEGORIES } from "@/data/categories";
import type { CategorySlug } from "@/types/tools";
import { ToolCard } from "@/components/common/ToolCard";
import { getFavorites, getRecentTools, toggleFavoriteSlug } from "@/lib/storage/local-store";

export function ToolDirectoryClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CategorySlug>("all");
  const [viewMode, setViewMode] = useState<"all" | "favorites" | "recent">("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
    setRecentSlugs(getRecentTools());
  }, []);

  const handleToggleFav = (slug: string) => {
    setFavorites(toggleFavoriteSlug(slug));
  };

  const filtered = useMemo(() => {
    let base = query.trim() ? searchTools(query) : TOOLS;
    if (category !== "all") {
      base = base.filter((t) => t.category === category);
    }
    if (viewMode === "favorites") {
      base = base.filter((t) => favorites.includes(t.slug));
    } else if (viewMode === "recent") {
      const order = recentSlugs.map((s) => TOOL_MAP[s]).filter((t): t is NonNullable<typeof t> => Boolean(t));
      const set = new Set(base.map((b) => b.slug));
      base = order.filter((o) => set.has(o.slug));
    }
    return base;
  }, [query, category, viewMode, favorites, recentSlugs]);

  return (
    <div className="space-y-6">
      <div className="surface-subtle space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools by name, WCAG criterion (e.g., 1.4.3, 2.5.8), or keyword..."
              aria-label="Filter tools by keyword"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--text)]"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value as "all" | CategorySlug)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          >
            <option value="all">All 10 Categories ({TOOLS.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tool list view">
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "all"
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              All Tools ({TOOLS.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("favorites")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "favorites"
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              <Star className="h-3.5 w-3.5" aria-hidden="true" />
              Favorites ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("recent")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === "recent"
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Recently Used ({recentSlugs.length})
            </button>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Showing <strong>{filtered.length}</strong> tool(s)
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card py-12 text-center">
          <p className="text-base font-semibold text-[var(--text)]">No matching tools found</p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {viewMode === "favorites"
              ? "Click the star icon on any tool card to save it to your local Favorites."
              : viewMode === "recent"
              ? "Open any tool to see it tracked in Recently Used."
              : "Try clearing your search filter or choosing All Categories."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={tool}
              isFavorite={favorites.includes(tool.slug)}
              onToggleFavorite={handleToggleFav}
            />
          ))}
        </div>
      )}
    </div>
  );
}
