import { useT } from "../i18n";
import { useLabels } from "../labels";
import { parseCount } from "../math/table";
import { useTable } from "../store";

export interface CellProps {
  r: number;
  c: number;
}

/** Step 1: a cell where a number from the exercise can be typed. */
export default function SetupCell({ r, c }: CellProps) {
  const t = useT();
  const labels = useLabels();
  const text = useTable((s) => s.given[r]?.[c] ?? "");
  const isTotal = useTable(
    (s) => r === s.rowNames.length || c === s.colNames.length,
  );
  const setGiven = useTable((s) => s.setGiven);
  const invalid = parseCount(text) === "invalid";

  return (
    <td class={`cell${isTotal ? " cross__total" : ""}`}>
      <input
        class={`cell__input${invalid ? " cell__input--wrong" : ""}`}
        type="text"
        inputMode="numeric"
        autocomplete="off"
        value={text}
        aria-invalid={invalid}
        aria-label={t("table.cell", { row: labels.row(r), col: labels.col(c) })}
        onInput={(e) => setGiven(r, c, e.currentTarget.value)}
      />
    </td>
  );
}
