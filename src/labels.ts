import { useT } from "./i18n";
import { useTable } from "./store";

/**
 * The names shown for rows and columns. An index past the last category is
 * the total. A name left empty falls back to "Row 2" / "Column 2".
 */
export function useLabels(): {
  row: (index: number) => string;
  col: (index: number) => string;
} {
  const t = useT();
  const rowNames = useTable((s) => s.rowNames);
  const colNames = useTable((s) => s.colNames);
  return {
    row: (i) =>
      i >= rowNames.length
        ? t("table.total")
        : rowNames[i]?.trim() || t("table.newRow", { n: i + 1 }),
    col: (j) =>
      j >= colNames.length
        ? t("table.total")
        : colNames[j]?.trim() || t("table.newCol", { n: j + 1 }),
  };
}
