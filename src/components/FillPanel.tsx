import { useT } from "../i18n";
import { cellStatus, useTable } from "../store";
import Actions from "./Actions";

export default function FillPanel() {
  const t = useT();
  const state = useTable();

  let total = 0;
  let done = 0;
  let wrong = false;
  state.given.forEach((row, r) =>
    row.forEach((_, c) => {
      const status = cellStatus(state, r, c);
      if (status === "given") return;
      total++;
      if (status === "correct") done++;
      if (status === "wrong") wrong = true;
    }),
  );

  return (
    <section class="panel">
      <h2 class="panel__title">{t("fill.title")}</h2>
      <p class="panel__text">{t("fill.help")}</p>
      <progress class="panel__progress" value={done} max={total} />
      <p class="status status--info" role="status">
        {t("fill.progress", { done, total })}
      </p>
      {wrong && <p class="status status--bad">{t("fill.wrong")}</p>}
      <Actions />
    </section>
  );
}
