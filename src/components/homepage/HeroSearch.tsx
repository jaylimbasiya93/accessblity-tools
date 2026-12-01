"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { searchTools } from "@/data/tools";
import { CATEGORY_MAP } from "@/data/categories";

export function HeroSearch() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query).slice(0, 6);
  }, [query]);

  return (
    <div className="relative mx-auto mt-6 max-w-xl">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 shadow-sm focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/20">
        <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 126 tools (e.g. contrast, alt text, ARIA, PDF, 2.5.8)..."
          aria-label="Search accessibility tools"
          className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
      </div>

      {query.trim().length > 0 && (
        <div className="surface-card absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto p-2 text-left shadow-xl">
          {results.length === 0 ? (
            <p className="p-3 text-center text-xs text-[var(--text-muted)]">
              No tools matched &ldquo;{query}&rdquo;. Try browsing{" "}
              <Link href="/tools" className="text-[var(--accent)] underline">
                all 126 tools
              </Link>
              .
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/tools/${t.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--bg-subtle)]"
                  >
                    <div>
                      <span className="font-medium text-[var(--text)]">{t.name}</span>
                      <span className="ml-2 text-xs text-[var(--text-muted)]">
                        {CATEGORY_MAP[t.category]?.shortName}
                      </span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
