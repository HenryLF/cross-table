import { useT } from "../i18n";
import { useLabels } from "../labels";
import { MIN_CATEGORIES } from "../math/table";
import { useTable } from "../store";

export interface NameCellProps {
  axis: "row" | "col";
  index: number; // past the last category: the "Total" header
}

/** A row or column header. Its name can be edited during step 1. */
export default function NameCell({ axis, index }: NameCellProps) {
  const t = useT();
  const labels = useLabels();
  const phase = useTable((s) => s.phase);
  const names = useTable((s) => (axis === "row" ? s.rowNames : s.colNames));
  const setName = useTable((s) => (axis === "row" ? s.setRowName : s.setColName));
  const remove = useTable((s) => (axis === "row" ? s.removeRow : s.removeCol));

  const label = axis === "row" ? labels.row(index) : labels.col(index);
  const isTotal = index >= names.length;
  const scope = axis === "row" ? "row" : "col";

  if (isTotal || phase !== "setup") {
    return (
      <th scope={scope} class={`cross__name${isTotal ? " cross__total" : ""}`}>
        {label}
      </th>
    );
  }

  return (
    <th scope={scope} class="cross__name">
      <div class="name">
        <input
          class="name__input"
          type="text"
          maxLength={30}
          value={names[index] ?? ""}
          placeholder={label}
          aria-label={t(axis === "row" ? "table.rowName" : "table.colName", {
            n: index + 1,
          })}
          onInput={(e) => setName(index, e.currentTarget.value)}
        />
        {names.length > MIN_CATEGORIES && (
          <button
            type="button"
            class="name__remove"
            title={t(axis === "row" ? "table.removeRow" : "table.removeCol", {
              name: label,
            })}
            aria-label={t(
              axis === "row" ? "table.removeRow" : "table.removeCol",
              { name: label },
            )}
            onClick={() => remove(index)}
          >
            ×
          </button>
        )}
      </div>
    </th>
  );
}
