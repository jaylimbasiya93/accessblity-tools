"use client";

import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import type { ToolDefinition } from "@/types/tools";
import { analyzeReadability } from "@/lib/readability/readability-engine";
import { CopyButton } from "@/components/common/CopyButton";

const SAMPLE_PROSE = `Making digital products accessible helps everyone navigate, read, and complete tasks independently. When teams use clear plain language, readable line lengths, and generous text spacing, users with dyslexia, low vision, and cognitive fatigue experience dramatically less friction.

However, overly complex terminology and long nested sentences create unnecessary barriers. Aim for direct active sentences that explain each step clearly.`;

const AMBIGUITY_STRING = "Il1  O0  bdpq  rn/m  cl/d  8B  S5  Z2";

export function TypographyEngine({ tool }: { tool: ToolDefinition }) {
  const [text, setText] = useState(SAMPLE_PROSE);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [wordSpacing, setWordSpacing] = useState(0);
  const [paraSpacing, setParaSpacing] = useState(1.25);
  const [maxWidthCh, setMaxWidthCh] = useState(65);
  const [zoomPct, setZoomPct] = useState(100);
  const [justified, setJustified] = useState(false);
  const [fontA, setFontA] = useState("system-ui, -apple-system, sans-serif");
  const [fontB, setFontB] = useState("Verdana, Geneva, sans-serif");
  const [softBg, setSoftBg] = useState(false);

  if (tool.engine === "typography-readability") {
    const res = analyzeReadability(text);
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="readability-input" className="text-sm font-medium text-[var(--text)]">
              Text or Copy to Evaluate
            </label>
            <button
              type="button"
              onClick={() => setText(SAMPLE_PROSE)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-muted)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Sample
            </button>
          </div>
          <textarea
            id="readability-input"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-sm leading-relaxed text-[var(--text)]"
            placeholder="Paste article, UI copy, or instructions..."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card p-4">
            <p className="text-xs text-[var(--text-muted)]">Flesch Reading Ease</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {res.fleschReadingEase.toFixed(1)}
            </p>
            <p className="mt-0.5 text-xs text-[var(--accent)]">{res.easeLabel}</p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-[var(--text-muted)]">Flesch-Kincaid Grade</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              Grade {res.fleschKincaidGrade.toFixed(1)}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">WCAG 3.1.5 target ~7–9</p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-[var(--text-muted)]">Words / Sentences</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {res.wordCount} / {res.sentenceCount}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Avg {res.avgWordsPerSentence.toFixed(1)} words/sentence
            </p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-[var(--text-muted)]">Est. Reading Time</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text)]">
              {res.readingTimeSeconds}s
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {res.avgSyllablesPerWord.toFixed(2)} syllables/word
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-card p-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Long Sentences (&gt; 22 words: {res.longSentences.length})
            </h3>
            {res.longSentences.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--success)]">All sentences are concise.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-xs text-[var(--text-secondary)]">
                {res.longSentences.map((s) => (
                  <li key={s.index} className="rounded-lg bg-[var(--warning-soft)]/50 p-2.5">
                    <span className="font-semibold text-[var(--warning)]">
                      Sentence {s.index} ({s.wordCount} words):
                    </span>{" "}
                    {s.text}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card p-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Multi-Syllable Words &amp; Passive Voice Hints
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {res.complexWords.length === 0 ? (
                <span className="text-xs text-[var(--text-muted)]">No 3+ syllable words flagged.</span>
              ) : (
                res.complexWords.map((w) => (
                  <span
                    key={w.word}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs"
                  >
                    {w.word} ({w.syllables} syl)
                  </span>
                ))
              )}
            </div>
            {res.passiveVoiceMatches.length > 0 && (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                Possible passive constructions: {res.passiveVoiceMatches.join(", ")}
              </p>
            )}
          </div>
        </div>

        <p className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
          <strong>Methodology note:</strong> Flesch Reading Ease and Flesch-Kincaid Grade Level are
          statistical estimates calibrated for English prose and may not produce accurate results for
          other languages, code snippets, or bullet lists.
        </p>
      </div>
    );
  }

  if (tool.engine === "font-comparison") {
    const fonts = [
      { label: "System Sans (Inter/Segoe/SF)", value: "system-ui, -apple-system, sans-serif" },
      { label: "Verdana (Wide Aperture)", value: "Verdana, Geneva, sans-serif" },
      { label: "Tahoma (Open Humanist)", value: "Tahoma, Geneva, sans-serif" },
      { label: "Arial / Helvetica", value: "Arial, Helvetica, sans-serif" },
      { label: "Georgia (Readable Serif)", value: "Georgia, serif" },
      { label: "JetBrains / Monospace", value: "ui-monospace, SFMono-Regular, monospace" },
    ];

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="font-a" className="block text-xs font-medium text-[var(--text)]">
              Font A
            </label>
            <select
              id="font-a"
              value={fontA}
              onChange={(e) => setFontA(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            >
              {fonts.map((f) => (
                <option key={f.label} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          {tool.mode === "compare" && (
            <div>
              <label htmlFor="font-b" className="block text-xs font-medium text-[var(--text)]">
                Font B
              </label>
              <select
                id="font-b"
                value={fontB}
                onChange={(e) => setFontB(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              >
                {fonts.map((f) => (
                  <option key={f.label} value={f.value}>{f.label}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="cmp-size" className="block text-xs font-medium text-[var(--text)]">
              Size ({fontSize}px) · Letter Spacing ({letterSpacing}em)
            </label>
            <div className="mt-2 flex gap-3">
              <input type="range" min={13} max={24} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-[var(--accent)]" aria-label="Font size" />
              <button
                type="button"
                onClick={() => setSoftBg((p) => !p)}
                className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs"
              >
                {softBg ? "White BG" : "Cream Tint"}
              </button>
            </div>
          </div>
        </div>

        <div className={`grid gap-4 ${tool.mode === "compare" ? "md:grid-cols-2" : ""}`}>
          {[fontA, ...(tool.mode === "compare" ? [fontB] : [])].map((stack, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[var(--border)] p-6 text-slate-900"
              style={{
                backgroundColor: softBg ? "#FDFBF7" : "#FFFFFF",
                fontFamily: stack,
                fontSize: `${fontSize}px`,
                lineHeight,
                letterSpacing: `${letterSpacing}em`,
              }}
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {fonts.find((f) => f.value === stack)?.label ?? stack}
              </p>
              <p className="mb-3 rounded-lg bg-slate-100 px-3 py-2 font-semibold tracking-wide">
                {AMBIGUITY_STRING}
              </p>
              <p>{SAMPLE_PROSE.split("\n\n")[0]}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // typography-simulator
  const applyWcag1412 = () => {
    setLineHeight(1.5);
    setParaSpacing(2.0);
    setLetterSpacing(0.12);
    setWordSpacing(0.16);
  };

  const resetTypo = () => {
    setFontSize(16);
    setLineHeight(1.6);
    setLetterSpacing(0);
    setWordSpacing(0);
    setParaSpacing(1.25);
    setMaxWidthCh(65);
    setZoomPct(100);
    setJustified(false);
  };

  const effectiveSize = (fontSize * zoomPct) / 100;
  const generatedCss = `.prose {\n  font-size: ${(effectiveSize / 16).toFixed(3)}rem; /* ${effectiveSize.toFixed(1)}px */\n  line-height: ${lineHeight};\n  letter-spacing: ${letterSpacing}em;\n  word-spacing: ${wordSpacing}em;\n  max-width: ${maxWidthCh}ch;\n  text-align: ${justified ? "justify" : "left"};\n}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={applyWcag1412}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Apply WCAG 1.4.12 Spacing Override
        </button>
        <div className="flex flex-wrap gap-2">
          {[100, 150, 200].map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoomPct(z)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                zoomPct === z
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {z}% Zoom
            </button>
          ))}
          <button
            type="button"
            onClick={resetTypo}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text-muted)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs font-medium text-[var(--text)]">
          Font Size: {fontSize}px ({(fontSize / 16).toFixed(2)}rem)
          <input type="range" min={12} max={32} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Line Height: {lineHeight}
          <input type="range" min={1} max={2.2} step={0.05} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Letter Spacing: {letterSpacing}em
          <input type="range" min={-0.04} max={0.25} step={0.01} value={letterSpacing} onChange={(e) => setLetterSpacing(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Word Spacing: {wordSpacing}em
          <input type="range" min={0} max={0.35} step={0.01} value={wordSpacing} onChange={(e) => setWordSpacing(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Paragraph Spacing: {paraSpacing}em
          <input type="range" min={0.5} max={2.5} step={0.1} value={paraSpacing} onChange={(e) => setParaSpacing(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
        <label className="text-xs font-medium text-[var(--text)]">
          Line Measure: {maxWidthCh}ch {maxWidthCh > 80 ? "(Exceeds 80ch)" : "(Optimal)"}
          <input type="range" min={35} max={105} value={maxWidthCh} onChange={(e) => setMaxWidthCh(Number(e.target.value))} className="mt-1.5 block w-full accent-[var(--accent)]" />
        </label>
      </div>

      <div className="surface-card p-6">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Live Typography &amp; UI Overflow Preview
          </span>
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input type="checkbox" checked={justified} onChange={(e) => setJustified(e.target.checked)} className="accent-[var(--accent)]" />
            Compare Justified Alignment
          </label>
        </div>

        <div
          style={{
            fontSize: `${effectiveSize}px`,
            lineHeight,
            letterSpacing: `${letterSpacing}em`,
            wordSpacing: `${wordSpacing}em`,
            maxWidth: `${maxWidthCh}ch`,
            textAlign: justified ? "justify" : "left",
          }}
          className="text-[var(--text)]"
        >
          {SAMPLE_PROSE.split("\n\n").map((p, idx) => (
            <p key={idx} style={{ marginBottom: `${paraSpacing}em` }}>
              {p}
            </p>
          ))}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="min-h-10 rounded-lg bg-[var(--accent)] px-4 py-2 text-white">
              Flexible Action Button
            </button>
            <button type="button" className="min-h-10 rounded-lg border border-[var(--border)] px-4 py-2">
              Secondary Action
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
        <pre className="overflow-x-auto text-xs text-[var(--text-secondary)]"><code>{generatedCss}</code></pre>
        <CopyButton value={generatedCss} label="Copy CSS" />
      </div>
    </div>
  );
}
