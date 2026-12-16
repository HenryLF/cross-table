import { useT } from "../i18n";
import { useTable } from "../store";

/** "Edit the data" (back to step 1) and "New table" (erase everything). */
export default function Actions() {
  const t = useT();
  const phase = useTable((s) => s.phase);
  const editData = useTable((s) => s.editData);
  const reset = useTable((s) => s.reset);

  return (
    <div class="actions">
      {phase !== "setup" && (
        <button type="button" class="button" onClick={editData}>
          {t("action.edit")}
        </button>
      )}
      <button
        type="button"
        class="button"
        onClick={() => {
          if (confirm(t("action.confirmNew"))) reset();
        }}
      >
        {t("action.new")}
      </button>
    </div>
  );
}
