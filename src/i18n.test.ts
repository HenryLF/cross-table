import { expect, test } from "bun:test";
import { pickLang, translate } from "./i18n";

test("pickLang", () => {
  expect(pickLang(["fr-FR", "en"])).toBe("fr");
  expect(pickLang(["en-US", "fr"])).toBe("en");
  expect(pickLang(["de", "es"])).toBe("en");
  expect(pickLang([])).toBe("en");
});

test("translate fills in parameters", () => {
  expect(translate("en", "fill.progress", { done: 2, total: 5 })).toBe(
    "2 of 5 cells found",
  );
  expect(translate("fr", "explore.both", { row: "A", col: "B" })).toBe(
    "« A » et « B »",
  );
});

test("French puts a non-breaking space before : ? and !", () => {
  expect(translate("fr", "setup.unit")).toContain(" ?");
  expect(translate("fr", "explore.done")).toContain(" !");
});
