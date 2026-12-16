import { useEffect } from "preact/hooks";
import { translate } from "../i18n";
import { useTable } from "../store";
import CrossTable from "./CrossTable";
import ExplorePanel from "./ExplorePanel";
import FillPanel from "./FillPanel";
import LanguageSwitch from "./LanguageSwitch";
import SetupPanel from "./SetupPanel";
import Stepper from "./Stepper";

export default function App() {
  const lang = useTable((s) => s.lang);
  const phase = useTable((s) => s.phase);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = translate(lang, "app.title");
  }, [lang]);

  return (
    <div class="app">
      <header class="app__header">
        <h1 class="app__title">{translate(lang, "app.title")}</h1>
        <LanguageSwitch />
      </header>
      <Stepper />
      <main class="app__main">
        <CrossTable />
        <aside class="app__side">
          {phase === "setup" && <SetupPanel />}
          {phase === "fill" && <FillPanel />}
          {phase === "explore" && <ExplorePanel />}
        </aside>
      </main>
    </div>
  );
}
