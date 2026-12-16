import { useT } from "../i18n";
import { analyze } from "../math/table";
import { parseGiven, useTable } from "../store";
import Actions from "./Actions";

export default function SetupPanel() {
  const t = useT();
  const given = useTable((s) => s.given);
  const rows = useTable((s) => s.rowNames.length);
  const cols = useTable((s) => s.colNames.length);
  const unit = useTable((s) => s.unit);
  const setUnit = useTable((s) => s.setUnit);
  const startFill = useTable((s) => s.startFill);
  const startRandom = useTable((s) => s.startRandom);

  const known = parseGiven(given);
  const analysis = known === null ? null : analyze(rows, cols, known);
  const ready = analysis?.kind === "solvable";

  let tone = "bad";
  let message: string;
  if (analysis === null) {
    message = t("setup.invalid");
  } else if (analysis.kind === "incomplete") {
    tone = "info";
    message = t("setup.incomplete", { n: analysis.missing });
  } else if (analysis.kind === "solvable") {
    tone = "good";
    message = t("setup.solvable");
  } else {
    message = t(`setup.${analysis.kind}`);
  }

  return (
    <section class="panel">
      <h2 class="panel__title">{t("setup.title")}</h2>
      <p class="panel__text">{t("setup.help")}</p>
      <label class="field">
        <span class="field__label">{t("setup.unit")}</span>
        <input
          class="field__input"
          type="text"
          maxLength={30}
          value={unit}
          onInput={(e) => setUnit(e.currentTarget.value)}
        />
      </label>
      <p class={`status status--${tone}`} role="status">
        {message}
      </p>
      <button
        type="button"
        class="button button--primary"
        disabled={!ready}
        onClick={startFill}
      >
        {t("setup.start")}
      </button>
      <p class="panel__text panel__text--rule">{t("setup.randomHelp")}</p>
      <button
        type="button"
        class="button"
        onClick={() => {
          startRandom();
          startFill();
        }}
      >
        {t("setup.random")}
      </button>
      <Actions />
    </section>
  );
}
