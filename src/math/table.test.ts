import { expect, test } from "bun:test";
import { analyze, parseCount, randomKnown, withTotals } from "./table";

const _ = null;

test("parseCount", () => {
  expect(parseCount("")).toBe(null);
  expect(parseCount("  ")).toBe(null);
  expect(parseCount(" 12 ")).toBe(12);
  expect(parseCount("0")).toBe(0);
  expect(parseCount("-3")).toBe("invalid");
  expect(parseCount("1.5")).toBe("invalid");
  expect(parseCount("abc")).toBe("invalid");
  expect(parseCount("1234567")).toBe("invalid");
});

test("withTotals", () => {
  expect(withTotals([[1, 2], [3, 4]])).toEqual([
    [1, 2, 3],
    [3, 4, 7],
    [4, 6, 10],
  ]);
});

test("empty table misses one number per inner cell", () => {
  expect(analyze(2, 2, [])).toEqual({ kind: "incomplete", missing: 4 });
  expect(analyze(2, 3, [])).toEqual({ kind: "incomplete", missing: 6 });
});

test("classic exercise: both in A and B, total of A, total of B, total", () => {
  const known = [
    [12, _, 30],
    [_, _, _],
    [20, _, 50],
  ];
  expect(analyze(2, 2, known)).toEqual({
    kind: "solvable",
    solution: [
      [12, 18, 30],
      [8, 12, 20],
      [20, 30, 50],
    ],
  });
});

test("one number short", () => {
  const known = [
    [12, _, 30],
    [_, _, _],
    [_, _, 50],
  ];
  expect(analyze(2, 2, known)).toEqual({ kind: "incomplete", missing: 1 });
});

test("totals alone are never enough", () => {
  const known = [
    [_, _, 30],
    [_, _, 20],
    [20, 30, 50],
  ];
  expect(analyze(2, 2, known)).toEqual({ kind: "incomplete", missing: 1 });
});

test("a redundant number is fine, a conflicting one is not", () => {
  const known = [
    [12, 18, 30],
    [_, _, 20],
    [20, _, 50],
  ];
  expect(analyze(2, 2, known).kind).toBe("solvable");
  known[2]![2] = 51;
  expect(analyze(2, 2, known)).toEqual({ kind: "contradiction" });
});

test("conflicting totals", () => {
  const known = [
    [_, _, 30],
    [_, _, 20],
    [_, _, 60],
  ];
  expect(analyze(2, 2, known)).toEqual({ kind: "contradiction" });
});

test("a cell larger than its total is caught before the table is complete", () => {
  const known = [
    [40, _, 30],
    [_, _, _],
    [_, _, _],
  ];
  expect(analyze(2, 2, known)).toEqual({ kind: "negative" });
});

test("three by three", () => {
  const solution = withTotals([
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
  ]);
  const known = [
    [1, 2, _, _],
    [4, _, 6, _],
    [_, _, _, 24],
    [_, 15, _, 45],
  ];
  expect(analyze(3, 3, known)).toEqual({ kind: "incomplete", missing: 2 });
  known[0]![3] = 6;
  expect(analyze(3, 3, known)).toEqual({ kind: "incomplete", missing: 1 });
  known[3]![0] = 12;
  expect(analyze(3, 3, known)).toEqual({ kind: "solvable", solution });
});

test("randomKnown gives a solvable table with no redundant number", () => {
  for (const [rows, cols] of [[2, 2], [2, 3], [3, 3], [5, 5]] as const) {
    for (let i = 0; i < 25; i++) {
      const known = randomKnown(rows, cols);
      expect(analyze(rows, cols, known).kind).toBe("solvable");
      expect(known.flat().filter((v) => v !== null)).toHaveLength(rows * cols);
    }
  }
});
