import { useT, type MessageKey } from "../i18n";
import { useTable, type Phase } from "../store";

const STEPS: readonly { phase: Phase; label: MessageKey }[] = [
  { phase: "setup", label: "step.setup" },
  { phase: "fill", label: "step.fill" },
  { phase: "explore", label: "step.explore" },
];

export default function Stepper() {
  const t = useT();
  const phase = useTable((s) => s.phase);
  const current = STEPS.findIndex((step) => step.phase === phase);

  return (
    <ol class="stepper">
      {STEPS.map((step, index) => {
        const state =
          index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li
            key={step.phase}
            class={`stepper__step stepper__step--${state}`}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span class="stepper__number">
              {state === "done" ? "✓" : index + 1}
            </span>
            {t(step.label)}
          </li>
        );
      })}
    </ol>
  );
}
