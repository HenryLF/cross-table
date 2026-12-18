import type { Lang } from "./lang";
import { useTable } from "./store";

// Language detection lives in lang.ts, so that store.ts can use it without
// importing this file (this file imports the store: a cycle breaks the dev server).
export { detectLang, LANG_STORAGE_KEY, pickLang, type Lang } from "./lang";

const en = {
  "app.title": "Cross Table",
  "lang.label": "Language",
  "step.setup": "Enter the data",
  "step.fill": "Complete the table",
  "step.explore": "Explore proportions",
  "table.caption": "Cross table",
  "table.total": "Total",
  "table.rowName": "Name of row {n}",
  "table.colName": "Name of column {n}",
  "table.newRow": "Row {n}",
  "table.newCol": "Column {n}",
  "table.addRow": "+ Row",
  "table.addCol": "+ Column",
  "table.removeRow": "Remove row {name}",
  "table.removeCol": "Remove column {name}",
  "table.cell": "{row}, {col}",
  "setup.title": "1. Enter the data",
  "setup.help":
    "Rename the rows and columns, then type every number the exercise gives you in its cell. Leave the other cells empty.",
  "setup.unit": "What is counted?",
  "setup.invalid": "Use whole numbers only (0, 1, 2…).",
  "setup.incomplete":
    "Not enough information yet: at least {n} more number(s) needed.",
  "setup.contradiction":
    "These numbers do not fit together. Check them against the exercise.",
  "setup.negative":
    "A part is larger than its total. Check the numbers against the exercise.",
  "setup.solvable": "Good! The table can now be completed.",
  "setup.start": "Complete the table",
  "setup.random": "Random table",
  "setup.randomHelp": "No exercise at hand? Get a random one and go straight to step 2.",
  "fill.title": "2. Complete the table",
  "fill.help":
    "Work out the missing numbers. Type an answer, then press Enter to check it.",
  "fill.progress": "{done} of {total} cells found",
  "fill.wrong": "A red cell is wrong: look at its row and its column again.",
  "fill.correctCell": "correct",
  "fill.wrongCell": "wrong",
  "explore.title": "3. Explore proportions",
  "explore.done": "Well done, the table is complete!",
  "explore.help":
    "Click a cell inside the table (the part), then a total (the whole). A row or column total can also be the part of the grand total.",
  "explore.pick": "A click on a row or column total chooses:",
  "explore.pickPart": "the part",
  "explore.pickWhole": "the whole",
  "explore.part": "Part",
  "explore.whole": "Whole",
  "explore.both": "“{row}” and “{col}”",
  "explore.one": "“{name}”",
  "explore.inTotal": "in total",
  "explore.outOf": "out of",
  "explore.zero": "This total is 0: there is no proportion to compute.",
  "action.edit": "Edit the data",
  "action.new": "New table",
  "action.confirmNew": "Start a new table? Everything will be erased.",
};

export type MessageKey = keyof typeof en;

//   is the non-breaking space French puts before ":", "?" and "!".
const fr: Record<MessageKey, string> = {
  "app.title": "Tableau croisé",
  "lang.label": "Langue",
  "step.setup": "Saisir les données",
  "step.fill": "Compléter le tableau",
  "step.explore": "Explorer les proportions",
  "table.caption": "Tableau croisé",
  "table.total": "Total",
  "table.rowName": "Nom de la ligne {n}",
  "table.colName": "Nom de la colonne {n}",
  "table.newRow": "Ligne {n}",
  "table.newCol": "Colonne {n}",
  "table.addRow": "+ Ligne",
  "table.addCol": "+ Colonne",
  "table.removeRow": "Supprimer la ligne {name}",
  "table.removeCol": "Supprimer la colonne {name}",
  "table.cell": "{row}, {col}",
  "setup.title": "1. Saisir les données",
  "setup.help":
    "Renomme les lignes et les colonnes, puis écris chaque nombre donné par l'énoncé dans sa case. Laisse les autres cases vides.",
  "setup.unit": "Que compte-t-on ?",
  "setup.invalid": "Utilise uniquement des nombres entiers (0, 1, 2…).",
  "setup.incomplete":
    "Pas encore assez d'informations : il manque au moins {n} nombre(s).",
  "setup.contradiction":
    "Ces nombres ne vont pas ensemble. Vérifie-les avec l'énoncé.",
  "setup.negative":
    "Une partie est plus grande que son total. Vérifie les nombres avec l'énoncé.",
  "setup.solvable": "Bravo ! Le tableau peut maintenant être complété.",
  "setup.start": "Compléter le tableau",
  "setup.random": "Tableau aléatoire",
  "setup.randomHelp":
    "Pas d'énoncé sous la main\u00a0? Obtiens un exercice au hasard et passe directement à l'étape 2.",
  "fill.title": "2. Compléter le tableau",
  "fill.help":
    "Calcule les nombres manquants. Écris une réponse, puis appuie sur Entrée pour la vérifier.",
  "fill.progress": "{done} cases trouvées sur {total}",
  "fill.wrong":
    "Une case rouge est fausse : regarde à nouveau sa ligne et sa colonne.",
  "fill.correctCell": "juste",
  "fill.wrongCell": "faux",
  "explore.title": "3. Explorer les proportions",
  "explore.done": "Bravo, le tableau est complet !",
  "explore.help":
    "Clique sur une case à l'intérieur du tableau (la partie), puis sur un total (le tout). Le total d'une ligne ou d'une colonne peut aussi être la partie du total général.",
  "explore.pick": "Un clic sur le total d'une ligne ou d'une colonne choisit\u00a0:",
  "explore.pickPart": "la partie",
  "explore.pickWhole": "le tout",
  "explore.part": "Partie",
  "explore.whole": "Tout",
  "explore.both": "« {row} » et « {col} »",
  "explore.one": "« {name} »",
  "explore.inTotal": "au total",
  "explore.outOf": "sur",
  "explore.zero": "Ce total vaut 0 : il n'y a pas de proportion à calculer.",
  "action.edit": "Modifier les données",
  "action.new": "Nouveau tableau",
  "action.confirmNew": "Commencer un nouveau tableau ? Tout sera effacé.",
};

export function translate(
  lang: Lang,
  key: MessageKey,
  params: Record<string, string | number> = {},
): string {
  const text = lang === "fr" ? fr[key] : en[key];
  return text.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

export function useT(): (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string {
  const lang = useTable((s) => s.lang);
  return (key, params) => translate(lang, key, params);
}
