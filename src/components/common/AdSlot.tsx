"use client";

import { useEffect, useRef } from "react";

interface HilltopScriptElement extends HTMLScriptElement {
  settings?: Record<string, unknown>;
}

export function AdSlot({
  placement,
  variant = "sidebar",
}: {
  placement: string;
  variant?: "horizontal" | "sidebar";
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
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
  }, [placement, variant]);

  const sizeClass =
    variant === "sidebar"
      ? "min-h-[250px] w-full"
      : "min-h-[100px] w-full";

  return (
    <aside
      aria-label={`Advertisement (${placement})`}
      className={`no-print flex flex-col items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-2 ${sizeClass}`}
      data-ad-placement={placement}
    >
      <span className="mb-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)] opacity-70">
        Advertisement
      </span>
      <div
        ref={containerRef}
        className="flex min-h-[220px] w-full items-center justify-center"
      />
    </aside>
  );
}
