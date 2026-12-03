"use client";

import { useEffect, useRef } from "react";

interface HilltopScriptElement extends HTMLScriptElement {
  settings?: Record<string, unknown>;
}

export function AdSlot({
  placement,
  variant = "horizontal",
}: {
  placement: string;
  variant?: "horizontal" | "sidebar";
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== "sidebar" || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = "";

    const script = document.createElement("script") as HilltopScriptElement;
    script.settings = {};
    script.src =
      "//juvenilechoice.com/bCX.VNspd/Gwle0TYGW/cq/qe-mI9/u/ZgU_lNkSPvTscy2/O/Dwc/0vN/jXkMt/N/zuYm4xNfzVQv3XM/ww";
    script.async = true;
    script.referrerPolicy = "no-referrer-when-downgrade";

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [variant, placement]);

  // CLS-safe reserved container placed strictly outside interactive tool workspaces
  const sizeClass =
    variant === "sidebar"
      ? "min-h-[250px] w-full"
      : "min-h-[100px] w-full";

  if (variant === "sidebar") {
    return (
      <aside
        aria-label={`Advertisement (${placement})`}
        className={`no-print flex items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2 ${sizeClass}`}
        data-ad-placement={placement}
      >
        <div ref={containerRef} className="flex w-full items-center justify-center" />
      </aside>
    );
  }

  return (
    <aside
      aria-label={`Advertisement slot (${placement})`}
      className={`no-print flex items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-center text-xs text-[var(--text-muted)] ${sizeClass}`}
      data-ad-placement={placement}
    >
      <div>
        <span className="block font-medium uppercase tracking-wider text-[10px] opacity-75">
          Sponsored Space
        </span>
        <span className="mt-0.5 block text-[11px] opacity-70">
          Reserved non-intrusive ad slot ({placement}) — zero layout shift
        </span>
      </div>
    </aside>
  );
}
