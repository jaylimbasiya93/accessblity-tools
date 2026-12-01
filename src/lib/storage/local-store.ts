"use client";

const PREFIX = "a11y_toolkit_";

export function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getFavorites(): string[] {
  return readLocalJson<string[]>("favorites", []);
}

export function toggleFavoriteSlug(slug: string): string[] {
  const current = getFavorites();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  writeLocalJson("favorites", next);
  return next;
}

export function getRecentTools(): string[] {
  return readLocalJson<string[]>("recent_tools", []);
}

export function recordRecentTool(slug: string): string[] {
  const current = getRecentTools().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 10);
  writeLocalJson("recent_tools", next);
  return next;
}
