export interface ReadabilityResult {
  wordCount: number;
  sentenceCount: number;
  syllableCount: number;
  characterCount: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  readingTimeSeconds: number;
  easeLabel: string;
  longSentences: { index: number; wordCount: number; text: string }[];
  complexWords: { word: string; syllables: number; count: number }[];
  passiveVoiceMatches: string[];
}

export function countSyllables(rawWord: string): number {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let cleaned = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  cleaned = cleaned.replace(/^y/, "");
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

export function analyzeReadability(text: string): ReadabilityResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      syllableCount: 0,
      characterCount: 0,
      avgWordsPerSentence: 0,
      avgSyllablesPerWord: 0,
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      readingTimeSeconds: 0,
      easeLabel: "No text provided",
      longSentences: [],
      complexWords: [],
      passiveVoiceMatches: [],
    };
  }

  const sentences = trimmed
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && /[a-zA-Z0-9]/.test(s));

  const words = trimmed.match(/[A-Za-z0-9'’-]+/g) ?? [];
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = words.length;

  let syllableCount = 0;
  const complexMap = new Map<string, { syllables: number; count: number }>();

  for (const w of words) {
    const syl = countSyllables(w);
    syllableCount += syl;
    const clean = w.toLowerCase().replace(/[^a-z]/g, "");
    if (syl >= 3 && clean.length >= 6) {
      const existing = complexMap.get(clean);
      if (existing) {
        existing.count += 1;
      } else {
        complexMap.set(clean, { syllables: syl, count: 1 });
      }
    }
  }

  const avgWordsPerSentence = wordCount > 0 ? wordCount / sentenceCount : 0;
  const avgSyllablesPerWord = wordCount > 0 ? syllableCount / wordCount : 0;

  const fleschReadingEase =
    wordCount > 0
      ? Math.max(0, Math.min(100, 206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord))
      : 0;

  const fleschKincaidGrade =
    wordCount > 0
      ? Math.max(0, 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59)
      : 0;

  let easeLabel = "Very Difficult (College Graduate)";
  if (fleschReadingEase >= 90) easeLabel = "Very Easy (5th Grade)";
  else if (fleschReadingEase >= 80) easeLabel = "Easy (6th Grade)";
  else if (fleschReadingEase >= 70) easeLabel = "Fairly Easy (7th Grade)";
  else if (fleschReadingEase >= 60) easeLabel = "Standard / Plain English (8th–9th Grade)";
  else if (fleschReadingEase >= 50) easeLabel = "Fairly Difficult (10th–12th Grade)";
  else if (fleschReadingEase >= 30) easeLabel = "Difficult (College Level)";

  const longSentences = sentences
    .map((s, idx) => {
      const wc = (s.match(/[A-Za-z0-9'’-]+/g) ?? []).length;
      return { index: idx + 1, wordCount: wc, text: s };
    })
    .filter((s) => s.wordCount > 22);

  const complexWords = Array.from(complexMap.entries())
    .map(([word, info]) => ({ word, ...info }))
    .sort((a, b) => b.syllables - a.syllables || b.count - a.count)
    .slice(0, 15);

  const passiveRegex =
    /\b(?:is|are|was|were|be|been|being)\s+[a-z]+(?:ed|en|wn|nt|lt)\b/gi;
  const passiveVoiceMatches = Array.from(new Set(trimmed.match(passiveRegex) ?? [])).slice(0, 10);

  return {
    wordCount,
    sentenceCount,
    syllableCount,
    characterCount: trimmed.length,
    avgWordsPerSentence,
    avgSyllablesPerWord,
    fleschReadingEase,
    fleschKincaidGrade,
    readingTimeSeconds: Math.ceil((wordCount / 200) * 60),
    easeLabel,
    longSentences,
    complexWords,
    passiveVoiceMatches,
  };
}
