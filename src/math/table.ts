import { div, frac, mul, ONE, sub, ZERO, type Fraction } from "./fraction";

// A cross table has `rows` x `cols` inner cells, plus a total column and a
// total row. Every grid in the app is therefore (rows + 1) x (cols + 1):
// index `rows` is the total row, index `cols` is the total column.

export const MIN_CATEGORIES = 2;
export const MAX_CATEGORIES = 5;

/** What the student typed in a cell: nothing, a count, or something else. */
export function parseCount(text: string): number | null | "invalid" {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  if (!/^\d{1,6}$/.test(trimmed)) return "invalid";
  return Number(trimmed);
}

export type Analysis =
  // Several tables fit the numbers. `missing` more numbers are needed.
  | { kind: "incomplete"; missing: number }
  // No table fits the numbers.
  | { kind: "contradiction" }
  // The numbers force a cell below zero.
  | { kind: "negative" }
  // Exactly one table fits: `solution` is the full grid, totals included.
  | { kind: "solvable"; solution: number[][] };

/** Adds the total column and the total row to a grid of inner cells. */
export function withTotals(inner: number[][]): number[][] {
  const cols = inner[0]?.length ?? 0;
  const full = inner.map((row) => [...row, row.reduce((a, b) => a + b, 0)]);
  const totals: number[] = [];
  for (let c = 0; c <= cols; c++) {
    totals.push(full.reduce((sum, row) => sum + (row[c] ?? 0), 0));
  }
  return [...full, totals];
}

/**
 * Decides whether the known numbers pin down the whole table.
 *
 * Each known number is a linear equation on the inner cells (a total is the
 * sum of the cells it covers). The table is solvable when that system has
 * exactly one solution, made of non-negative integers.
 */
export function analyze(
  rows: number,
  cols: number,
  known: readonly (readonly (number | null)[])[],
): Analysis {
  const n = rows * cols;
  const system: Fraction[][] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const value = known[r]?.[c];
      if (value === null || value === undefined) continue;
      const equation: Fraction[] = new Array<Fraction>(n + 1).fill(ZERO);
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          if ((r === rows || r === i) && (c === cols || c === j)) {
            equation[i * cols + j] = ONE;
          }
        }
      }
      equation[n] = frac(value);
      system.push(equation);
    }
  }

  // Gauss-Jordan elimination.
  const pivots: number[] = [];
  for (let col = 0; col < n && pivots.length < system.length; col++) {
    const rank = pivots.length;
    const found = system.findIndex((eq, k) => k >= rank && eq[col]!.n !== 0);
    if (found === -1) continue;
    [system[rank], system[found]] = [system[found]!, system[rank]!];
    const pivotRow = system[rank]!;
    const pivot = pivotRow[col]!;
    for (let k = col; k <= n; k++) pivotRow[k] = div(pivotRow[k]!, pivot);
    for (const [index, eq] of system.entries()) {
      const factor = eq[col]!;
      if (index === rank || factor.n === 0) continue;
      for (let k = col; k <= n; k++) {
        eq[k] = sub(eq[k]!, mul(factor, pivotRow[k]!));
      }
    }
    pivots.push(col);
  }
  const rank = pivots.length;

  // A leftover row reads "0 = value".
  for (let k = rank; k < system.length; k++) {
    if (system[k]![n]!.n !== 0) return { kind: "contradiction" };
  }

  // A row with a single coefficient gives the value of one cell, even when
  // the rest of the table is still open.
  const inner: number[] = new Array<number>(n).fill(0);
  let negative = false;
  for (let k = 0; k < rank; k++) {
    const eq = system[k]!;
    const alone = eq.every((x, i) => i === n || i === pivots[k] || x.n === 0);
    if (!alone) continue;
    const value = eq[n]!;
    if (value.d !== 1) return { kind: "contradiction" };
    if (value.n < 0) negative = true;
    inner[pivots[k]!] = value.n;
  }
  if (negative) return { kind: "negative" };
  if (rank < n) return { kind: "incomplete", missing: n - rank };

  const grid: number[][] = [];
  for (let i = 0; i < rows; i++) grid.push(inner.slice(i * cols, (i + 1) * cols));
  return { kind: "solvable", solution: withTotals(grid) };
}

/**
 * A random exercise: a full table, and just enough known numbers to solve it.
 * Returns the known numbers; `analyze` on them is always "solvable".
 *
 * The cells are visited in random order and one is kept only when it brings
 * new information, so no known number is redundant.
 */
export function randomKnown(
  rows: number,
  cols: number,
  random: () => number = Math.random,
): (number | null)[][] {
  const inner: number[][] = [];
  for (let i = 0; i < rows; i++) {
    const row: number[] = [];
    for (let j = 0; j < cols; j++) row.push(1 + Math.floor(random() * 30));
    inner.push(row);
  }
  const solution = withTotals(inner);

  const cells: [number, number][] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) cells.push([r, c]);
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j]!, cells[i]!];
  }

  const known: (number | null)[][] = solution.map((row) => row.map(() => null));
  let missing = rows * cols;
  for (const [r, c] of cells) {
    if (missing === 0) break;
    known[r]![c] = solution[r]![c]!;
    const analysis = analyze(rows, cols, known);
    const left = analysis.kind === "incomplete" ? analysis.missing : 0;
    if (left < missing) missing = left;
    else known[r]![c] = null; // redundant
  }
  return known;
}
