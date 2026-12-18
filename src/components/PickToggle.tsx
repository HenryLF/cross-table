import { useT } from "../i18n";
import { useTable, type PickMode } from "../store";

const PICKS: readonly PickMode[] = ["part", "whole"];

/**
 * Step 3: a row or column total can be the part (of the grand total) or the
 * whole (of one of its cells). This says which one a click on it chooses.
 */
export default function PickToggle() {
  const t = useT();
  const pick = useTable((s) => s.pick);
  const setPick = useTable((s) => s.setPick);

  return (
    <div class="pick">
      <span id="pick-label">{t("explore.pick")}</span>
      <div class="toggle" role="group" aria-labelledby="pick-label">
        {PICKS.map((p) => (
          <button
            key={p}
            type="button"
            class={`toggle__button toggle__button--${p}${p === pick ? " toggle__button--active" : ""}`}
            aria-pressed={p === pick}
            onClick={() => setPick(p)}
          >
            {t(p === "part" ? "explore.pickPart" : "explore.pickWhole")}
          </button>
        ))}
      </div>
    </div>
  );
}
