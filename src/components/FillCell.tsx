import { useT } from "../i18n";
import { useLabels } from "../labels";
import { cellStatus, useTable } from "../store";
import type { CellProps } from "./SetupCell";

/**
 * Step 2: a given number, a found number, or an input for the answer.
 * An answer is checked when the student presses Enter or leaves the cell.
 */
export default function FillCell({ r, c }: CellProps) {
  const t = useT();
  const labels = useLabels();
  const status = useTable((s) => cellStatus(s, r, c));
  const value = useTable((s) => s.solution?.[r]?.[c]);
  const answer = useTable((s) => s.answers[r]?.[c] ?? "");
  const isTotal = useTable(
    (s) => r === s.rowNames.length || c === s.colNames.length,
  );
  const setAnswer = useTable((s) => s.setAnswer);
  const checkAnswer = useTable((s) => s.checkAnswer);
  const total = isTotal ? " cross__total" : "";

  if (status === "given") {
    return <td class={`cell cell--given${total}`}>{value}</td>;
  }
  if (status === "correct") {
    return (
      <td class={`cell cell--correct${total}`}>
        {value}
        <span class="cell__mark" role="img" aria-label={t("fill.correctCell")}>
          ✓
        </span>
      </td>
    );
  }
  return (
    <td class={`cell${total}`}>
      <input
        class={`cell__input${status === "wrong" ? " cell__input--wrong" : ""}`}
        type="text"
        inputMode="numeric"
        autocomplete="off"
        value={answer}
        aria-invalid={status === "wrong"}
        aria-label={t("table.cell", { row: labels.row(r), col: labels.col(c) })}
        onInput={(e) => setAnswer(r, c, e.currentTarget.value)}
        onBlur={() => checkAnswer(r, c)}
        onKeyDown={(e) => {
          if (e.key === "Enter") checkAnswer(r, c);
        }}
      />
    </td>
  );
}
