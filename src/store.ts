import { create } from "zustand";
import { defaults, detectLang, LANG_STORAGE_KEY, type Lang } from "./lang";
import {
  analyze,
  MAX_CATEGORIES,
  MIN_CATEGORIES,
  parseCount,
  randomKnown,
} from "./math/table";
import { randomTheme } from "./themes";

// The three steps of the app.
// - setup: name the categories and enter the numbers of the exercise.
// - fill: work out the missing cells.
// - explore: pick two cells and read the proportion between them.
export type Phase = "setup" | "fill" | "explore";

export interface CellRef {
  r: number;
  c: number;
}

// Step 3: a row or column total can be the part or the whole.
export type PickMode = "part" | "whole";

export type CellStatus = "given" | "correct" | "wrong" | "pending";

// Every grid is (rows + 1) x (cols + 1): the last row and the last column
// hold the totals.
interface TableState {
  lang: Lang;
  phase: Phase;
  rowNames: string[];
  colNames: string[];
  unit: string; // what is counted: "people", "students"...
  given: string[][]; // step 1, as typed
  answers: string[][]; // step 2, as typed
  checked: boolean[][]; // step 2: the student has confirmed this answer
  solution: number[][] | null;
  // Step 3. The part is an inner cell, or a row/column total (then the whole
  // is the grand total). The whole is a total that contains the part.
  part: CellRef;
  whole: CellRef;
  pick: PickMode; // what a click on a row/column total chooses
  setLang: (lang: Lang) => void;
  setRowName: (index: number, name: string) => void;
  setColName: (index: number, name: string) => void;
  setUnit: (unit: string) => void;
  addRow: (name: string) => void;
  addCol: (name: string) => void;
  removeRow: (index: number) => void;
  removeCol: (index: number) => void;
  setGiven: (r: number, c: number, text: string) => void;
  startFill: () => void;
  startRandom: () => void;
  setAnswer: (r: number, c: number, text: string) => void;
  checkAnswer: (r: number, c: number) => void;
  selectPart: (r: number, c: number) => void;
  selectWhole: (r: number, c: number) => void;
  setPick: (pick: PickMode) => void;
  editData: () => void;
  reset: () => void;
}

function grid<T>(rows: number, cols: number, value: T): T[][] {
  return Array.from({ length: rows }, () => new Array<T>(cols).fill(value));
}

function setCell<T>(cells: T[][], r: number, c: number, value: T): T[][] {
  return cells.map((row, i) =>
    i === r ? row.map((cell, j) => (j === c ? value : cell)) : row,
  );
}

function replaceAt(list: string[], index: number, value: string): string[] {
  return list.map((item, i) => (i === index ? value : item));
}

export function parseGiven(given: string[][]): (number | null)[][] | null {
  const known: (number | null)[][] = [];
  for (const row of given) {
    const parsed: (number | null)[] = [];
    for (const text of row) {
      const value = parseCount(text);
      if (value === "invalid") return null;
      parsed.push(value);
    }
    known.push(parsed);
  }
  return known;
}

export function cellStatus(
  s: Pick<TableState, "given" | "answers" | "checked" | "solution">,
  r: number,
  c: number,
): CellStatus {
  if (typeof parseCount(s.given[r]?.[c] ?? "") === "number") return "given";
  if (!s.checked[r]?.[c]) return "pending";
  const answer = parseCount(s.answers[r]?.[c] ?? "");
  return answer === s.solution?.[r]?.[c] ? "correct" : "wrong";
}

function fresh(lang: Lang) {
  const names = defaults(lang);
  const rows = names.rowNames.length + 1;
  const cols = names.colNames.length + 1;
  return {
    phase: "setup" as Phase,
    ...names,
    given: grid(rows, cols, ""),
    answers: grid(rows, cols, ""),
    checked: grid(rows, cols, false),
    solution: null,
    part: { r: 0, c: 0 },
    whole: { r: rows - 1, c: cols - 1 },
    pick: "whole" as PickMode,
  };
}

export const useTable = create<TableState>()((set) => ({
  lang: detectLang(),
  ...fresh(detectLang()),

  setLang: (lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Storage can be unavailable (private browsing). The choice still
      // applies for this visit.
    }
    set({ lang });
  },

  setRowName: (index, name) =>
    set((s) => ({ rowNames: replaceAt(s.rowNames, index, name) })),
  setColName: (index, name) =>
    set((s) => ({ colNames: replaceAt(s.colNames, index, name) })),
  setUnit: (unit) => set({ unit }),

  // New categories go just before the totals.
  addRow: (name) =>
    set((s) => {
      if (s.phase !== "setup" || s.rowNames.length >= MAX_CATEGORIES) return s;
      const given = [...s.given];
      given.splice(s.rowNames.length, 0, new Array<string>(s.colNames.length + 1).fill(""));
      return { rowNames: [...s.rowNames, name], given };
    }),
  addCol: (name) =>
    set((s) => {
      if (s.phase !== "setup" || s.colNames.length >= MAX_CATEGORIES) return s;
      const at = s.colNames.length;
      return {
        colNames: [...s.colNames, name],
        given: s.given.map((row) => [...row.slice(0, at), "", ...row.slice(at)]),
      };
    }),
  removeRow: (index) =>
    set((s) => {
      if (s.phase !== "setup" || s.rowNames.length <= MIN_CATEGORIES) return s;
      if (index < 0 || index >= s.rowNames.length) return s;
      return {
        rowNames: s.rowNames.filter((_, i) => i !== index),
        given: s.given.filter((_, i) => i !== index),
      };
    }),
  removeCol: (index) =>
    set((s) => {
      if (s.phase !== "setup" || s.colNames.length <= MIN_CATEGORIES) return s;
      if (index < 0 || index >= s.colNames.length) return s;
      return {
        colNames: s.colNames.filter((_, i) => i !== index),
        given: s.given.map((row) => row.filter((_, j) => j !== index)),
      };
    }),

  setGiven: (r, c, text) =>
    set((s) => ({ given: setCell(s.given, r, c, text) })),

  startFill: () =>
    set((s) => {
      const rows = s.rowNames.length;
      const cols = s.colNames.length;
      const known = parseGiven(s.given);
      if (known === null) return s;
      const analysis = analyze(rows, cols, known);
      if (analysis.kind !== "solvable") return s;
      const nothingToFind = known.every((row) => row.every((v) => v !== null));
      return {
        phase: nothingToFind ? "explore" : "fill",
        solution: analysis.solution,
        answers: grid(rows + 1, cols + 1, ""),
        checked: grid(rows + 1, cols + 1, false),
        part: { r: 0, c: 0 },
        whole: { r: rows, c: cols },
        pick: "whole",
      };
    }),

  // Replaces step 1 with a random exercise: names from a ready-made theme
  // (which also decides the size of the table) and just enough numbers.
  startRandom: () =>
    set((s) => {
      if (s.phase !== "setup") return s;
      const picked = randomTheme(s.lang, s);
      const known = randomKnown(picked.rowNames.length, picked.colNames.length);
      return {
        unit: picked.unit,
        rowNames: [...picked.rowNames],
        colNames: [...picked.colNames],
        given: known.map((row) => row.map((v) => (v === null ? "" : String(v)))),
      };
    }),

  // Editing an answer puts it back to "not checked yet".
  setAnswer: (r, c, text) =>
    set((s) => ({
      answers: setCell(s.answers, r, c, text),
      checked: setCell(s.checked, r, c, false),
    })),

  checkAnswer: (r, c) =>
    set((s) => {
      if (s.phase !== "fill" || (s.answers[r]?.[c] ?? "").trim() === "") return s;
      const next = { ...s, checked: setCell(s.checked, r, c, true) };
      const done = next.given.every((row, i) =>
        row.every((_, j) => {
          const status = cellStatus(next, i, j);
          return status === "given" || status === "correct";
        }),
      );
      return { checked: next.checked, phase: done ? "explore" : "fill" };
    }),

  // The whole must contain the part. Picking one moves the other if needed.
  selectPart: (r, c) =>
    set((s) => {
      const rows = s.rowNames.length;
      const cols = s.colNames.length;
      if (r === rows && c === cols) return s; // the grand total is never a part
      // A row or column total is only a part of the grand total.
      const contains =
        r < rows &&
        c < cols &&
        (s.whole.r === rows || s.whole.r === r) &&
        (s.whole.c === cols || s.whole.c === c);
      return {
        part: { r, c },
        whole: contains ? s.whole : { r: rows, c: cols },
      };
    }),
  selectWhole: (r, c) =>
    set((s) => {
      const rows = s.rowNames.length;
      const cols = s.colNames.length;
      if (r === rows && c === cols) return { whole: { r, c } };
      // A row or column total: the part moves to an inner cell of that line.
      return {
        whole: { r, c },
        part: {
          r: r < rows ? r : s.part.r < rows ? s.part.r : 0,
          c: c < cols ? c : s.part.c < cols ? s.part.c : 0,
        },
      };
    }),
  setPick: (pick) => set({ pick }),

  editData: () => set({ phase: "setup" }),
  reset: () => set((s) => fresh(s.lang)),
}));
