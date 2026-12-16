import { expect, test } from "bun:test";
import { MAX_CATEGORIES, MIN_CATEGORIES } from "./math/table";
import { randomTheme, theme, THEME_COUNT } from "./themes";

test("every theme has the same shape in both languages and fits the table", () => {
  for (let i = 0; i < THEME_COUNT; i++) {
    const en = theme(i, "en");
    const fr = theme(i, "fr");
    expect(fr.rowNames).toHaveLength(en.rowNames.length);
    expect(fr.colNames).toHaveLength(en.colNames.length);
    for (const names of [en.rowNames, en.colNames, fr.rowNames, fr.colNames]) {
      expect(names.length).toBeGreaterThanOrEqual(MIN_CATEGORIES);
      expect(names.length).toBeLessThanOrEqual(MAX_CATEGORIES);
      expect(names.every((name) => name.trim() !== "")).toBe(true);
    }
    expect(en.unit && fr.unit).toBeTruthy();
  }
});

test("randomTheme does not repeat the current theme", () => {
  for (let i = 0; i < THEME_COUNT; i++) {
    const current = theme(i, "fr");
    const next = randomTheme("fr", current, () => i / THEME_COUNT);
    expect(next).not.toEqual(current);
  }
});
