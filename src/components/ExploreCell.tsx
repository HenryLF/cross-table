import { useT } from "../i18n";
import { useLabels } from "../labels";
import { useTable } from "../store";
import type { CellProps } from "./SetupCell";

/**
 * Step 3: every cell is a button. An inner cell becomes the part, the grand
 * total becomes the whole. A row or column total becomes whichever the
 * student is picking (see PickToggle).
 */
export default function ExploreCell({ r, c }: CellProps) {
  const t = useT();
  const labels = useLabels();
  const value = useTable((s) => s.solution?.[r]?.[c]);
  const isTotal = useTable(
    (s) => r === s.rowNames.length || c === s.colNames.length,
  );
  const isPart = useTable((s) => s.part.r === r && s.part.c === c);
  const isWhole = useTable((s) => s.whole.r === r && s.whole.c === c);
  const selectPart = useTable((s) => s.selectPart);
  const selectWhole = useTable((s) => s.selectWhole);
  const asWhole = useTable(
    (s) =>
      (r === s.rowNames.length && c === s.colNames.length) ||
      (isTotal && s.pick === "whole"),
  );

  const role = isPart ? "part" : isWhole ? "whole" : null;
  const name = t("table.cell", { row: labels.row(r), col: labels.col(c) });

  return (
    <td class={`cell${isTotal ? " cross__total" : ""}`}>
      <button
        type="button"
        class={`cell__button${role ? ` cell__button--${role}` : ""}`}
        aria-pressed={role !== null}
        aria-label={
          role ? `${name}: ${value} (${t(`explore.${role}`)})` : `${name}: ${value}`
        }
        onClick={() => (asWhole ? selectWhole(r, c) : selectPart(r, c))}
      >
        {value}
      </button>
    </td>
  );
}
