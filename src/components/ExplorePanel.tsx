import { useT } from "../i18n";
import { useLabels } from "../labels";
import { proportion, proportionTex } from "../math/proportion";
import { useTable } from "../store";
import Actions from "./Actions";
import KaTeX from "./KaTeX";

export default function ExplorePanel() {
  const t = useT();
  const labels = useLabels();
  const lang = useTable((s) => s.lang);
  const unit = useTable((s) => s.unit.trim());
  const rows = useTable((s) => s.rowNames.length);
  const cols = useTable((s) => s.colNames.length);
  const part = useTable((s) => s.part);
  const whole = useTable((s) => s.whole);
  const solution = useTable((s) => s.solution);

  const partValue = solution?.[part.r]?.[part.c] ?? 0;
  const wholeValue = solution?.[whole.r]?.[whole.c] ?? 0;
  const result = proportion(partValue, wholeValue);

  // The whole is a row total, a column total, or the grand total.
  const wholeName =
    whole.r < rows
      ? t("explore.one", { name: labels.row(whole.r) })
      : whole.c < cols
        ? t("explore.one", { name: labels.col(whole.c) })
        : t("explore.inTotal");

  return (
    <section class="panel">
      <h2 class="panel__title">{t("explore.title")}</h2>
      <p class="status status--good" role="status">
        {t("explore.done")}
      </p>
      <p class="panel__text">{t("explore.help")}</p>
      <div class="proportion" aria-live="polite">
        <p class="proportion__sentence">
          <span class="proportion__part">
            <strong>{partValue}</strong> {unit}{" "}
            {t("explore.both", {
              row: labels.row(part.r),
              col: labels.col(part.c),
            })}
          </span>{" "}
          {t("explore.outOf")}{" "}
          <span class="proportion__whole">
            <strong>{wholeValue}</strong> {unit} {wholeName}
          </span>
        </p>
        {result === null ? (
          <p class="status status--bad">{t("explore.zero")}</p>
        ) : (
          <KaTeX class="proportion__math" tex={proportionTex(result, lang)} />
        )}
      </div>
      <Actions />
    </section>
  );
}
