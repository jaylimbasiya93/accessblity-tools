export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export type CvdType = "normal" | "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

/**
 * Normalizes a 3-char or 6-char hex color string to #RRGGBB uppercase.
 * Returns null if invalid.
 */
export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = cleaned.charAt(0);
    const g = cleaned.charAt(1);
    const b = cleaned.charAt(2);
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RGB | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const num = parseInt(norm.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

/**
 * Exact WCAG 2.2 Relative Luminance calculation.
 * Uses sRGB threshold 0.04045 per WCAG 2.1/2.2 specification.
 */
export function getRelativeLuminance({ r, g, b }: RGB): number {
  const linearize = (channel: number): number => {
    const sRGB = channel / 255;
    return sRGB <= 0.04045 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  const R = linearize(r);
  const G = linearize(g);
  const B = linearize(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Exact WCAG 2.2 Contrast Ratio: (L1 + 0.05) / (L2 + 0.05)
 */
export function getContrastRatio(rgb1: RGB, rgb2: RGB): number {
  const l1 = getRelativeLuminance(rgb1);
  const l2 = getRelativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastEvaluation {
  ratio: number;
  formattedRatio: string;
  normalAA: boolean;
  normalAAA: boolean;
  largeAA: boolean;
  largeAAA: boolean;
  uiComponentAA: boolean;
  fgLuminance: number;
  bgLuminance: number;
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastEvaluation | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const fgLuminance = getRelativeLuminance(fg);
  const bgLuminance = getRelativeLuminance(bg);
  const ratio = getContrastRatio(fg, bg);
  return {
    ratio,
    formattedRatio: `${ratio.toFixed(2)}:1`,
    normalAA: ratio >= 4.5,
    normalAAA: ratio >= 7.0,
    largeAA: ratio >= 3.0,
    largeAAA: ratio >= 4.5,
    uiComponentAA: ratio >= 3.0,
    fgLuminance,
    bgLuminance,
  };
}

/**
 * Parses flexible color input (HEX, rgb(...), hsl(...)) into normalized #RRGGBB.
 */
export function parseAnyColor(input: string): string | null {
  const trimmed = input.trim();
  const hex = normalizeHex(trimmed);
  if (hex) return hex;

  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (rgbMatch && rgbMatch[1] && rgbMatch[2] && rgbMatch[3]) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    if (r <= 255 && g <= 255 && b <= 255) {
      return rgbToHex({ r, g, b });
    }
  }

  const hslMatch = trimmed.match(/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?/i);
  if (hslMatch && hslMatch[1] && hslMatch[2] && hslMatch[3]) {
    const h = Number(hslMatch[1]);
    const s = Number(hslMatch[2]);
    const l = Number(hslMatch[3]);
    if (h <= 360 && s <= 100 && l <= 100) {
      return rgbToHex(hslToRgb({ h, s, l }));
    }
  }

  return null;
}

/**
 * Finds the nearest lightness adjustment of foregroundHex to meet targetRatio against backgroundHex.
 */
export function suggestAccessibleColor(
  fgHex: string,
  bgHex: string,
  targetRatio: number
): string | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  if (getContrastRatio(fg, bg) >= targetRatio) return normalizeHex(fgHex);

  const hsl = rgbToHsl(fg);
  const bgLum = getRelativeLuminance(bg);
  // Try moving darker if bg is light, or lighter if bg is dark; fallback to opposite if needed
  const directions = bgLum > 0.179 ? [-1, 1] : [1, -1];

  for (const dir of directions) {
    for (let step = 1; step <= 100; step++) {
      const nextL = hsl.l + dir * step;
      if (nextL < 0 || nextL > 100) break;
      const candidateRgb = hslToRgb({ h: hsl.h, s: hsl.s, l: nextL });
      if (getContrastRatio(candidateRgb, bg) >= targetRatio) {
        return rgbToHex(candidateRgb);
      }
    }
  }

  return bgLum > 0.179 ? "#000000" : "#FFFFFF";
}

/**
 * Viénot / Machado-inspired linear RGB color vision deficiency simulation matrices.
 */
const CVD_MATRICES: Record<Exclude<CvdType, "normal">, [number, number, number, number, number, number, number, number, number]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900],
  achromatopsia: [0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722, 0.2126, 0.7152, 0.0722],
};

export function simulateCvdRgb(rgb: RGB, type: CvdType): RGB {
  if (type === "normal") return rgb;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const toSrgb = (c: number) => {
    const clamped = Math.max(0, Math.min(1, c));
    const s = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(s * 255);
  };

  const m = CVD_MATRICES[type];
  const r = toLinear(rgb.r);
  const g = toLinear(rgb.g);
  const b = toLinear(rgb.b);

  if (type === "achromatopsia") {
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const v = toSrgb(lum);
    return { r: v, g: v, b: v };
  }

  return {
    r: toSrgb(m[0] * r + m[1] * g + m[2] * b),
    g: toSrgb(m[3] * r + m[4] * g + m[5] * b),
    b: toSrgb(m[6] * r + m[7] * g + m[8] * b),
  };
}

export function simulateCvdHex(hex: string, type: CvdType): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return rgbToHex(simulateCvdRgb(rgb, type));
}

export interface PaletteShade {
  step: number;
  hex: string;
  contrastVsWhite: number;
  contrastVsBlack: number;
  bestText: "#FFFFFF" | "#000000";
}

export function generateAccessiblePalette(baseHex: string): PaletteShade[] {
  const rgb = hexToRgb(baseHex) ?? { r: 37, g: 99, b: 235 };
  const hsl = rgbToHsl(rgb);
  const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  const lightnessMap: Record<number, number> = {
    50: 97,
    100: 93,
    200: 85,
    300: 74,
    400: 61,
    500: 49,
    600: 40,
    700: 32,
    800: 24,
    900: 17,
    950: 10,
  };
  const white: RGB = { r: 255, g: 255, b: 255 };
  const black: RGB = { r: 0, g: 0, b: 0 };

  return steps.map((step) => {
    const l = lightnessMap[step] ?? 50;
    const shadeRgb = hslToRgb({ h: hsl.h, s: Math.min(95, Math.max(12, hsl.s)), l });
    const hex = rgbToHex(shadeRgb);
    const contrastVsWhite = getContrastRatio(shadeRgb, white);
    const contrastVsBlack = getContrastRatio(shadeRgb, black);
    return {
      step,
      hex,
      contrastVsWhite,
      contrastVsBlack,
      bestText: contrastVsWhite >= contrastVsBlack ? "#FFFFFF" : "#000000",
    };
  });
}
