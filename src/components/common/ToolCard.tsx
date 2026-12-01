"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { CATEGORY_MAP } from "@/data/categories";

export function ToolCard({
  tool,
  isFavorite = false,
  onToggleFavorite,
}: {
  tool: ToolDefinition;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string) => void;
}) {
  const category = CATEGORY_MAP[tool.category];

  return (
    <article className="surface-card group relative flex flex-col justify-between p-5 transition-all duration-150 hover:border-[var(--accent)]/50 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
            {category?.shortName ?? tool.category}
          </span>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(tool.slug)}
              aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Save ${tool.name} to favorites`}
              aria-pressed={isFavorite}
              className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--warning)]"
            >
              <Star
                className={`h-4 w-4 ${isFavorite ? "fill-[var(--warning)] text-[var(--warning)]" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="text-base font-semibold tracking-tight text-[var(--text)] group-hover:text-[var(--accent)]">
          <Link href={`/tools/${tool.slug}`} className="focus:outline-none">
            <span className="absolute inset-0 z-0" aria-hidden="true" />
            {tool.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
          {tool.tagline}
        </p>
      </div>

      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-medium text-[var(--accent)]">
        <span className="pointer-events-none">Open tool</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
    </article>
  );
}
