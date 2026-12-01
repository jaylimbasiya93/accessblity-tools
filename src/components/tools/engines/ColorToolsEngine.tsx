"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Download, RotateCcw, Sparkles, Upload } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import {
  evaluateContrast,
  generateAccessiblePalette,
  hexToRgb,
  parseAnyColor,
  rgbToHex,
  rgbToHsl,
  simulateCvdHex,
  simulateCvdRgb,
  suggestAccessibleColor,
  type CvdType,
} from "@/lib/contrast/wcag-contrast";
import { CopyButton } from "@/components/common/CopyButton";
import { triggerFileDownload } from "@/lib/reports/report-exporter";
import { MAX_IMAGE_FILE_BYTES, validateFileUpload } from "@/lib/validation/file-validation";

function PassBadge({ pass, label }: { pass: boolean; label: string }) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
        pass
          ? "border-[var(--success)]/30 bg-[var(--success-soft)]/50"
          : "border-[var(--danger)]/30 bg-[var(--danger-soft)]/50"
      }`}
    >
      <span className="text-sm font-medium text-[var(--text)]">{label}</span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
          pass
            ? "bg-[var(--success)] text-white"
            : "bg-[var(--danger)] text-white"
        }`}
      >
        {pass ? "PASS" : "FAIL"}
      </span>
    </div>
  );
}

function ContrastCheckerPanel({ tool }: { tool: ToolDefinition }) {
  const defaultFg =
    tool.mode === "ui-component" || tool.mode === "non-text" ? "#475569" : "#1E293B";
  const [fgInput, setFgInput] = useState(defaultFg);
  const [bgInput, setBgInput] = useState("#FFFFFF");
  const [fgHex, setFgHex] = useState(defaultFg);
  const [bgHex, setBgHex] = useState("#FFFFFF");
  const [fontSizePx, setFontSizePx] = useState(tool.mode === "large-text" ? 28 : 16);
  const [fontWeight, setFontWeight] = useState(tool.mode === "large-text" ? 700 : 400);
  const [error, setError] = useState<string | null>(null);

  const handleFgChange = (val: string) => {
    setFgInput(val);
    const parsed = parseAnyColor(val);
    if (parsed) {
      setFgHex(parsed);
      setError(null);
    } else {
      setError("Enter a valid HEX (#1E293B), rgb(r,g,b), or hsl(h,s%,l%) color.");
    }
  };

  const handleBgChange = (val: string) => {
    setBgInput(val);
    const parsed = parseAnyColor(val);
    if (parsed) {
      setBgHex(parsed);
      setError(null);
    } else {
      setError("Enter a valid HEX (#FFFFFF), rgb(r,g,b), or hsl(h,s%,l%) color.");
    }
  };

  const swapColors = () => {
    setFgHex(bgHex);
    setBgHex(fgHex);
    setFgInput(bgHex);
    setBgInput(fgHex);
    setError(null);
  };

  const reset = () => {
    setFgHex(defaultFg);
    setBgHex("#FFFFFF");
    setFgInput(defaultFg);
    setBgInput("#FFFFFF");
    setFontSizePx(tool.mode === "large-text" ? 28 : 16);
    setFontWeight(tool.mode === "large-text" ? 700 : 400);
    setError(null);
  };

  const evalResult = evaluateContrast(fgHex, bgHex);
  const fgRgb = hexToRgb(fgHex);
  const bgRgb = hexToRgb(bgHex);
  const fgHsl = fgRgb ? rgbToHsl(fgRgb) : null;
  const bgHsl = bgRgb ? rgbToHsl(bgRgb) : null;

  const isWcagLarge = fontSizePx >= 24 || (fontWeight >= 700 && fontSizePx >= 18.67);
  const targetRatio =
    tool.mode === "aaa-focus"
      ? 7.0
      : tool.mode === "ui-component" || tool.mode === "non-text" || tool.mode === "large-text"
      ? 3.0
      : 4.5;
  const suggestedFg = suggestAccessibleColor(fgHex, bgHex, targetRatio);

  const cssSnippet = `:root {\n  --color-foreground: ${fgHex};\n  --color-background: ${bgHex};\n}`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <div className="space-y-2">
          <label htmlFor="fg-color-input" className="block text-sm font-medium text-[var(--text)]">
            {tool.mode === "ui-component" || tool.mode === "non-text"
              ? "Control / Icon Color"
              : "Foreground (Text) Color"}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fgHex}
              onChange={(e) => handleFgChange(e.target.value)}
              aria-label="Pick foreground color"
              className="h-10 w-12 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent p-0.5"
            />
            <input
              id="fg-color-input"
              type="text"
              value={fgInput}
              onChange={(e) => handleFgChange(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)]"
              placeholder="#1E293B or rgb(30,41,59)"
            />
          </div>
          {fgRgb && fgHsl && (
            <p className="font-mono text-xs text-[var(--text-muted)]">
              rgb({fgRgb.r}, {fgRgb.g}, {fgRgb.b}) · hsl({fgHsl.h}, {fgHsl.s}%, {fgHsl.l}%)
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={swapColors}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
            aria-label="Swap foreground and background colors"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            Swap
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        <div className="space-y-2">
          <label htmlFor="bg-color-input" className="block text-sm font-medium text-[var(--text)]">
            Background Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bgHex}
              onChange={(e) => handleBgChange(e.target.value)}
              aria-label="Pick background color"
              className="h-10 w-12 cursor-pointer rounded-lg border border-[var(--border)] bg-transparent p-0.5"
            />
            <input
              id="bg-color-input"
              type="text"
              value={bgInput}
              onChange={(e) => handleBgChange(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)]"
              placeholder="#FFFFFF"
            />
          </div>
          {bgRgb && bgHsl && (
            <p className="font-mono text-xs text-[var(--text-muted)]">
              rgb({bgRgb.r}, {bgRgb.g}, {bgRgb.b}) · hsl({bgHsl.h}, {bgHsl.s}%, {bgHsl.l}%)
            </p>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      {(tool.mode === "text-tester" || tool.mode === "large-text") && (
        <div className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="font-size-slider" className="flex justify-between text-xs font-medium text-[var(--text)]">
              <span>Font Size</span>
              <span className="font-mono">{fontSizePx}px ({isWcagLarge ? "WCAG Large" : "Normal"})</span>
            </label>
            <input
              id="font-size-slider"
              type="range"
              min={12}
              max={48}
              value={fontSizePx}
              onChange={(e) => setFontSizePx(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </div>
          <div>
            <label htmlFor="font-weight-select" className="block text-xs font-medium text-[var(--text)]">
              Font Weight
            </label>
            <select
              id="font-weight-select"
              value={fontWeight}
              onChange={(e) => setFontWeight(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text)]"
            >
              <option value={400}>400 (Regular)</option>
              <option value={500}>500 (Medium)</option>
              <option value={600}>600 (Semibold)</option>
              <option value={700}>700 (Bold)</option>
            </select>
          </div>
        </div>
      )}

      {evalResult && (
        <>
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <div className="surface-subtle flex flex-col justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  WCAG 2.2 Contrast Ratio
                </p>
                <p className="mt-2 text-4xl font-bold tracking-tight text-[var(--text)]">
                  {evalResult.formattedRatio}
                </p>
                <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
                  L1: {evalResult.fgLuminance.toFixed(4)} · L2: {evalResult.bgLuminance.toFixed(4)}
                </p>
              </div>

              {suggestedFg && suggestedFg !== fgHex && (
                <button
                  type="button"
                  onClick={() => handleFgChange(suggestedFg)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Use Accessible Fix ({suggestedFg})
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <PassBadge pass={evalResult.normalAA} label="Normal Text AA (4.5:1)" />
              <PassBadge pass={evalResult.normalAAA} label="Normal Text AAA (7.0:1)" />
              <PassBadge pass={evalResult.largeAA} label="Large Text AA (3.0:1)" />
              <PassBadge pass={evalResult.largeAAA} label="Large Text AAA (4.5:1)" />
              <div className="sm:col-span-2">
                <PassBadge pass={evalResult.uiComponentAA} label="UI Components & Graphical Objects 1.4.11 (3.0:1)" />
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div
            className="rounded-2xl border border-[var(--border)] p-6 transition-colors"
            style={{ backgroundColor: bgHex, color: fgHex }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
              Live Contrast Preview
            </p>
            {tool.mode === "ui-component" || tool.mode === "non-text" ? (
              <div className="mt-4 flex flex-wrap items-center gap-5">
                <div
                  className="rounded-lg px-4 py-2 text-sm font-medium"
                  style={{ border: `2px solid ${fgHex}`, color: fgHex }}
                >
                  Input Field Border
                </div>
                <div
                  className="flex h-6 w-6 items-center justify-center rounded border-2"
                  style={{ borderColor: fgHex }}
                  aria-hidden="true"
                >
                  <span className="h-3 w-3 rounded-xs" style={{ backgroundColor: fgHex }} />
                </div>
                <div className="flex items-end gap-2" aria-hidden="true">
                  <span className="h-6 w-4 rounded-t" style={{ backgroundColor: fgHex }} />
                  <span className="h-10 w-4 rounded-t" style={{ backgroundColor: fgHex }} />
                  <span className="h-8 w-4 rounded-t" style={{ backgroundColor: fgHex }} />
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <p style={{ fontSize: `${Math.max(fontSizePx, 22)}px`, fontWeight: 700 }}>
                  Clear, accessible headings guide every reader.
                </p>
                <p style={{ fontSize: `${fontSizePx}px`, fontWeight }}>
                  Body text should maintain at least 4.5:1 contrast for WCAG AA (or 7:1 for AAA) so
                  people with low vision or bright screens can read comfortably.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
            <code className="text-xs text-[var(--text-secondary)]">
              --color-foreground: {fgHex}; --color-background: {bgHex};
            </code>
            <div className="flex items-center gap-2">
              <CopyButton value={cssSnippet} label="Copy CSS" />
              <button
                type="button"
                onClick={() =>
                  triggerFileDownload(
                    "contrast-check.json",
                    JSON.stringify({ foreground: fgHex, background: bgHex, ...evalResult }, null, 2),
                    "application/json"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                JSON
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PaletteAndMatrixPanel({ tool }: { tool: ToolDefinition }) {
  const [baseHex, setBaseHex] = useState("#2563EB");
  const [paletteColors, setPaletteColors] = useState<string[]>([
    "#FFFFFF",
    "#F8FAFC",
    "#0F172A",
    "#2563EB",
    "#6D28D9",
    "#059669",
  ]);
  const [newColor, setNewColor] = useState("#DC2626");

  if (tool.mode === "matrix") {
    const addColor = () => {
      const parsed = parseAnyColor(newColor);
      if (parsed && !paletteColors.includes(parsed) && paletteColors.length < 8) {
        setPaletteColors([...paletteColors, parsed]);
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          {paletteColors.map((hex, i) => (
            <div key={hex} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5">
              <span className="h-4 w-4 rounded border border-black/15" style={{ backgroundColor: hex }} />
              <span className="font-mono text-xs text-[var(--text)]">{hex}</span>
              {paletteColors.length > 2 && (
                <button
                  type="button"
                  aria-label={`Remove ${hex}`}
                  onClick={() => setPaletteColors(paletteColors.filter((_, idx) => idx !== i))}
                  className="ml-1 text-xs text-[var(--text-muted)] hover:text-[var(--danger)]"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {paletteColors.length < 8 && (
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value.toUpperCase())}
                aria-label="Pick color to add"
                className="h-8 w-8 cursor-pointer rounded border border-[var(--border)]"
              />
              <button
                type="button"
                onClick={addColor}
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                Add Color
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)]">
                <th className="border-b border-[var(--border)] p-3 font-semibold text-[var(--text)]">
                  FG \ BG
                </th>
                {paletteColors.map((bg) => (
                  <th key={bg} className="border-b border-[var(--border)] p-3 font-mono font-semibold text-[var(--text)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded border border-black/15" style={{ backgroundColor: bg }} />
                      {bg}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paletteColors.map((fg) => (
                <tr key={fg} className="border-b border-[var(--border)] last:border-none">
                  <th scope="row" className="bg-[var(--bg-subtle)] p-3 font-mono font-semibold text-[var(--text)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-3 w-3 rounded border border-black/15" style={{ backgroundColor: fg }} />
                      {fg}
                    </span>
                  </th>
                  {paletteColors.map((bg) => {
                    if (fg === bg) {
                      return (
                        <td key={bg} className="p-3 text-center text-[var(--text-muted)]">
                          —
                        </td>
                      );
                    }
                    const res = evaluateContrast(fg, bg);
                    const badge = !res
                      ? "—"
                      : res.normalAAA
                      ? "AAA"
                      : res.normalAA
                      ? "AA"
                      : res.largeAA
                      ? "3:1"
                      : "Fail";
                    return (
                      <td key={bg} className="p-2.5">
                        <div
                          className="rounded-lg border border-black/10 px-2 py-1.5 text-center"
                          style={{ backgroundColor: bg, color: fg }}
                        >
                          <div className="font-mono font-bold">{res?.ratio.toFixed(2)}:1</div>
                          <div className="text-[10px] font-semibold opacity-90">{badge}</div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const shades = generateAccessiblePalette(baseHex);
  const cssVars = shades.map((s) => `  --brand-${s.step}: ${s.hex};`).join("\n");
  const cssOutput = `:root {\n${cssVars}\n}`;
  const jsonOutput = JSON.stringify(
    Object.fromEntries(shades.map((s) => [s.step, { hex: s.hex, vsWhite: Number(s.contrastVsWhite.toFixed(2)), vsBlack: Number(s.contrastVsBlack.toFixed(2)) }])),
    null,
    2
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <label htmlFor="palette-base-hex" className="block text-sm font-medium text-[var(--text)]">
            Base Brand Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={baseHex}
              onChange={(e) => setBaseHex(e.target.value.toUpperCase())}
              aria-label="Pick base brand color"
              className="h-10 w-12 cursor-pointer rounded-lg border border-[var(--border)]"
            />
            <input
              id="palette-base-hex"
              type="text"
              value={baseHex}
              onChange={(e) => {
                const parsed = parseAnyColor(e.target.value);
                if (parsed) setBaseHex(parsed);
              }}
              className="w-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-sm text-[var(--text)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <CopyButton value={cssOutput} label="Copy CSS Variables" />
          <button
            type="button"
            onClick={() => triggerFileDownload("accessible-palette.json", jsonOutput, "application/json")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {shades.map((shade) => (
          <div key={shade.step} className="surface-card overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-5"
              style={{ backgroundColor: shade.hex, color: shade.bestText }}
            >
              <span className="text-sm font-bold">{shade.step}</span>
              <span className="font-mono text-xs">{shade.hex}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 text-xs text-[var(--text-secondary)]">
              <span>vs White: {shade.contrastVsWhite.toFixed(2)}:1</span>
              <span>vs Black: {shade.contrastVsBlack.toFixed(2)}:1</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorBlindnessPanel({ tool }: { tool: ToolDefinition }) {
  const [swatches, setSwatches] = useState(["#DC2626", "#16A34A", "#2563EB", "#D97706"]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const types: { key: CvdType; label: string; note: string }[] =
    tool.mode === "all"
      ? [
          { key: "normal", label: "Normal Vision", note: "Original colors" },
          { key: "protanopia", label: "Protanopia", note: "Red-blind (absent L-cones)" },
          { key: "deuteranopia", label: "Deuteranopia", note: "Green-blind (absent M-cones)" },
          { key: "tritanopia", label: "Tritanopia", note: "Blue-yellow blind (absent S-cones)" },
          { key: "achromatopsia", label: "Grayscale / Achromatopsia", note: "Luminance only" },
        ]
      : [
          { key: "normal", label: "Original", note: "Baseline view" },
          {
            key: tool.mode as CvdType,
            label: tool.name.replace(" Simulator", ""),
            note: "Simulated perception",
          },
        ];

  const [selectedCanvasType, setSelectedCanvasType] = useState<CvdType>(
    tool.mode === "all" ? "deuteranopia" : (tool.mode as CvdType)
  );

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxW = 640;
      const scale = Math.min(1, maxW / img.width);
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      if (selectedCanvasType !== "normal") {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const sim = simulateCvdRgb(
            { r: data[i] ?? 0, g: data[i + 1] ?? 0, b: data[i + 2] ?? 0 },
            selectedCanvasType
          );
          data[i] = sim.r;
          data[i + 1] = sim.g;
          data[i + 2] = sim.b;
        }
        ctx.putImageData(imgData, 0, 0);
      }
    };
    img.src = imageUrl;
  }, [imageUrl, selectedCanvasType]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const check = validateFileUpload(file, [".png", ".jpg", ".jpeg", ".webp"], MAX_IMAGE_FILE_BYTES);
    if (!check.valid) {
      setUploadError(check.error);
      return;
    }
    setUploadError(null);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {swatches.map((hex, idx) => (
          <label key={idx} className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs">
            <input
              type="color"
              value={hex}
              onChange={(e) => {
                const next = [...swatches];
                next[idx] = e.target.value.toUpperCase();
                setSwatches(next);
              }}
              className="h-6 w-6 cursor-pointer rounded border-0"
            />
            <span className="font-mono">{hex}</span>
          </label>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {types.map((t) => (
          <div key={t.key} className="surface-card p-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">{t.label}</h3>
            <p className="text-xs text-[var(--text-muted)]">{t.note}</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {swatches.map((hex, i) => {
                const simHex = simulateCvdHex(hex, t.key);
                return (
                  <div key={i} className="text-center">
                    <div
                      className="h-12 rounded-lg border border-black/10"
                      style={{ backgroundColor: simHex }}
                    />
                    <span className="mt-1 block font-mono text-[10px] text-[var(--text-muted)]">
                      {simHex}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="surface-subtle space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Simulate Local Screenshot or Chart
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Upload a PNG, JPEG, or WebP image to process pixels locally on Canvas.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Local Image
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError && (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">{uploadError}</p>
        )}

        {imageUrl && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(["normal", "protanopia", "deuteranopia", "tritanopia", "achromatopsia"] as CvdType[]).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedCanvasType(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                      selectedCanvasType === t
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
            <canvas
              ref={canvasRef}
              className="max-w-full rounded-xl border border-[var(--border)] bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function GradientContrastPanel() {
  const [startHex, setStartHex] = useState("#0F172A");
  const [endHex, setEndHex] = useState("#1D4ED8");
  const [textHex, setTextHex] = useState("#FFFFFF");
  const [angle, setAngle] = useState(135);

  const sRgb = hexToRgb(startHex) ?? { r: 15, g: 23, b: 42 };
  const eRgb = hexToRgb(endHex) ?? { r: 29, g: 78, b: 216 };
  const stops = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const hex = rgbToHex({
      r: sRgb.r + (eRgb.r - sRgb.r) * t,
      g: sRgb.g + (eRgb.g - sRgb.g) * t,
      b: sRgb.b + (eRgb.b - sRgb.b) * t,
    });
    const res = evaluateContrast(textHex, hex);
    return { pct: Math.round(t * 100), hex, ratio: res?.ratio ?? 1 };
  });
  const minRatio = Math.min(...stops.map((s) => s.ratio));
  const cssCode = `background: linear-gradient(${angle}deg, ${startHex} 0%, ${endHex} 100%);\ncolor: ${textHex};`;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="text-xs font-medium text-[var(--text)]">
          Start Color
          <input type="color" value={startHex} onChange={(e) => setStartHex(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          End Color
          <input type="color" value={endHex} onChange={(e) => setEndHex(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Text Color
          <input type="color" value={textHex} onChange={(e) => setTextHex(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Angle ({angle}deg)
          <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-3 block w-full accent-[var(--accent)]" />
        </label>
      </div>

      <div
        className="rounded-2xl p-8"
        style={{
          background: `linear-gradient(${angle}deg, ${startHex} 0%, ${endHex} 100%)`,
          color: textHex,
        }}
      >
        <p className="text-xl font-bold">Gradient Text Legibility Preview</p>
        <p className="mt-1 text-sm opacity-95">
          Minimum contrast across all 5 sampled stops: {minRatio.toFixed(2)}:1 (
          {minRatio >= 4.5 ? "Passes AA Normal Text" : minRatio >= 3 ? "Passes Large Text Only" : "Fails AA"})
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {stops.map((s) => (
          <div key={s.pct} className="surface-card p-3 text-center text-xs">
            <div className="mx-auto h-6 w-6 rounded border border-black/15" style={{ backgroundColor: s.hex }} />
            <div className="mt-1 font-mono">{s.pct}%</div>
            <div className="font-bold">{s.ratio.toFixed(2)}:1</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
        <code className="text-xs text-[var(--text-secondary)]">{cssCode}</code>
        <CopyButton value={cssCode} label="Copy CSS" />
      </div>
    </div>
  );
}

function FocusContrastPanel() {
  const [pageBg, setPageBg] = useState("#FFFFFF");
  const [btnBg, setBtnBg] = useState("#2563EB");
  const [ringColor, setRingColor] = useState("#1D4ED8");
  const [ringWidth, setRingWidth] = useState(2);
  const [ringOffset, setRingOffset] = useState(2);

  const vsPage = evaluateContrast(ringColor, pageBg)?.ratio ?? 1;
  const vsBtn = evaluateContrast(ringColor, btnBg)?.ratio ?? 1;
  const cssCode = `.btn:focus-visible {\n  outline: ${ringWidth}px solid ${ringColor};\n  outline-offset: ${ringOffset}px;\n}`;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-xs font-medium text-[var(--text)]">
          Page Surface ({pageBg})
          <input type="color" value={pageBg} onChange={(e) => setPageBg(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Button Surface ({btnBg})
          <input type="color" value={btnBg} onChange={(e) => setBtnBg(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Focus Ring ({ringColor})
          <input type="color" value={ringColor} onChange={(e) => setRingColor(e.target.value.toUpperCase())} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-[var(--border)]" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-[var(--text)]">
          Outline Thickness: {ringWidth}px (WCAG 2.4.13 recommends &ge; 2px)
          <input type="range" min={1} max={6} value={ringWidth} onChange={(e) => setRingWidth(Number(e.target.value))} className="mt-2 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Outline Offset: {ringOffset}px
          <input type="range" min={0} max={6} value={ringOffset} onChange={(e) => setRingOffset(Number(e.target.value))} className="mt-2 block w-full accent-[var(--accent)]" />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-[var(--border)] p-10" style={{ backgroundColor: pageBg }}>
        <button
          type="button"
          className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
          style={{
            backgroundColor: btnBg,
            outline: `${ringWidth}px solid ${ringColor}`,
            outlineOffset: `${ringOffset}px`,
          }}
        >
          Focused Control Preview
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <PassBadge pass={vsPage >= 3} label={`Ring vs Page Surface (${vsPage.toFixed(2)}:1 >= 3:1)`} />
        <PassBadge
          pass={ringOffset > 0 ? ringWidth >= 2 : vsBtn >= 3}
          label={
            ringOffset > 0
              ? `Outline Thickness (${ringWidth}px >= 2px)`
              : `Ring vs Button Surface (${vsBtn.toFixed(2)}:1 >= 3:1)`
          }
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
        <pre className="text-xs text-[var(--text-secondary)]"><code>{cssCode}</code></pre>
        <CopyButton value={cssCode} label="Copy CSS" />
      </div>
    </div>
  );
}

export function ColorToolsEngine({ tool }: { tool: ToolDefinition }) {
  switch (tool.engine) {
    case "color-palette":
      return <PaletteAndMatrixPanel tool={tool} />;
    case "color-blindness":
      return <ColorBlindnessPanel tool={tool} />;
    case "gradient-contrast":
      return <GradientContrastPanel />;
    case "focus-contrast":
      return <FocusContrastPanel />;
    default:
      return <ContrastCheckerPanel tool={tool} />;
  }
}
