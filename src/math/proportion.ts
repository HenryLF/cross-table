import { gcd } from "./fraction";
import type { Lang } from "../lang";

export interface Proportion {
  part: number;
  whole: number; // > 0
  divisor: number; // the common factor of numerator and denominator
  n: number; // reduced numerator
  d: number; // reduced denominator
  percent: number; // rounded to 2 decimals
  exact: boolean; // false when `percent` had to be rounded
}

export function proportion(part: number, whole: number): Proportion | null {
  if (whole <= 0) return null;
  const divisor = gcd(part, whole);
  return {
    part,
    whole,
    divisor,
    n: part / divisor,
    d: whole / divisor,
    percent: Math.round((part * 10000) / whole) / 100,
    exact: (part * 10000) % whole === 0,
  };
}

/** A number as written in the language: French uses a decimal comma. */
export function formatNumber(value: number, lang: Lang): string {
  const text = String(value);
  return lang === "fr" ? text.replace(".", ",") : text;
}

export const PART_COLOR = "#b45309";
export const WHOLE_COLOR = "#1d4ed8";
export const STEP_COLOR = "#6b7280";

/** The chain "fraction = reduced fraction = percentage" in TeX. */
export function proportionTex(p: Proportion, lang: Lang): string {
  const steps = [
    `\\dfrac{\\textcolor{${PART_COLOR}}{${p.part}}}{\\textcolor{${WHOLE_COLOR}}{${p.whole}}}`,
  ];
  if (p.divisor > 1 && p.part > 0) {
    // Both numbers written as products, with the common factor crossed out.
    const common = `\\cancel{${p.divisor}}`;
    // Greyed out and smaller: it is working, not a result.
    steps.push(
      `\\textcolor{${STEP_COLOR}}{\\small \\dfrac{${p.n} \\times ${common}}{${p.d} \\times ${common}}}`,
    );
  }
  if (p.d === 1) steps.push(String(p.n));
  else if (p.divisor > 1) steps.push(`\\dfrac{${p.n}}{${p.d}}`);

  // {,} keeps KaTeX from adding a space after the decimal comma.
  const percent = formatNumber(p.percent, lang).replace(",", "{,}");
  const sign = p.exact ? "=" : "\\approx";
  return `${steps.join(" = ")} ${sign} ${percent}\\,\\%`;
}
