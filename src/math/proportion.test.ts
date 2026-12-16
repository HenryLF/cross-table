import { expect, test } from "bun:test";
import { formatNumber, proportion, proportionTex } from "./proportion";

test("proportion reduces and converts", () => {
  expect(proportion(12, 30)).toEqual({
    part: 12,
    whole: 30,
    divisor: 6,
    n: 2,
    d: 5,
    percent: 40,
    exact: true,
  });
  expect(proportion(1, 3)).toMatchObject({ divisor: 1, percent: 33.33, exact: false });
  expect(proportion(1, 8)).toMatchObject({ percent: 12.5, exact: true });
  expect(proportion(0, 30)).toMatchObject({ n: 0, d: 1, percent: 0, exact: true });
  expect(proportion(5, 0)).toBe(null);
});

test("formatNumber", () => {
  expect(formatNumber(12.5, "fr")).toBe("12,5");
  expect(formatNumber(12.5, "en")).toBe("12.5");
});

const plain = (tex: string) => tex.replace(/\\textcolor\{#\w+\}\{(\d+)\}/g, "$1");

test("proportionTex", () => {
  expect(plain(proportionTex(proportion(12, 30)!, "en"))).toBe(
    "\\dfrac{12}{30} = \\textcolor{#6b7280}{\\small \\dfrac{2 \\times \\cancel{6}}{5 \\times \\cancel{6}}} = \\dfrac{2}{5} = 40\\,\\%",
  );
  expect(plain(proportionTex(proportion(1, 3)!, "fr"))).toBe(
    "\\dfrac{1}{3} \\approx 33{,}33\\,\\%",
  );
  expect(plain(proportionTex(proportion(30, 30)!, "en"))).toBe(
    "\\dfrac{30}{30} = \\textcolor{#6b7280}{\\small \\dfrac{1 \\times \\cancel{30}}{1 \\times \\cancel{30}}} = 1 = 100\\,\\%",
  );
  expect(plain(proportionTex(proportion(0, 30)!, "en"))).toBe(
    "\\dfrac{0}{30} = 0 = 0\\,\\%",
  );
});
