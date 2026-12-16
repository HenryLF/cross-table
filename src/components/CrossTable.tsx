import { useT } from "../i18n";
import { MAX_CATEGORIES } from "../math/table";
import { useTable } from "../store";
import ExploreCell from "./ExploreCell";
import FillCell from "./FillCell";
import NameCell from "./NameCell";
import SetupCell from "./SetupCell";

export default function CrossTable() {
  const t = useT();
  const phase = useTable((s) => s.phase);
  const rows = useTable((s) => s.rowNames.length);
  const cols = useTable((s) => s.colNames.length);
  const addRow = useTable((s) => s.addRow);
  const addCol = useTable((s) => s.addCol);

  const Cell =
    phase === "setup" ? SetupCell : phase === "fill" ? FillCell : ExploreCell;
  // Index `rows` / `cols` is the total line.
  const rowIndexes = Array.from({ length: rows + 1 }, (_, i) => i);
  const colIndexes = Array.from({ length: cols + 1 }, (_, j) => j);

  return (
    <section class="table-panel">
      {phase === "setup" && (
        <div class="table-panel__tools">
          <button
            type="button"
            class="button"
            disabled={rows >= MAX_CATEGORIES}
            onClick={() => addRow(t("table.newRow", { n: rows + 1 }))}
          >
            {t("table.addRow")}
          </button>
          <button
            type="button"
            class="button"
            disabled={cols >= MAX_CATEGORIES}
            onClick={() => addCol(t("table.newCol", { n: cols + 1 }))}
          >
            {t("table.addCol")}
          </button>
        </div>
      )}
      <div class="table-panel__scroll">
        <table class={`cross cross--${phase}`} aria-label={t("table.caption")}>
          <thead>
            <tr>
              <td class="cross__corner" />
              {colIndexes.map((c) => (
                <NameCell key={c} axis="col" index={c} />
              ))}
            </tr>
          </thead>
          <tbody>
            {rowIndexes.map((r) => (
              <tr key={r}>
                <NameCell axis="row" index={r} />
                {colIndexes.map((c) => (
                  <Cell key={c} r={r} c={c} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
