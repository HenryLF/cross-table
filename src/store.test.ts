import { beforeEach, expect, test } from "bun:test";
import { cellStatus, useTable } from "./store";

const s = () => useTable.getState();

function enter(rows: string[][]) {
  rows.forEach((row, r) => row.forEach((text, c) => s().setGiven(r, c, text)));
}

beforeEach(() => s().reset());

test("cannot start until the table is solvable", () => {
  enter([["12", "", "30"], ["", "", ""], ["", "", "50"]]);
  s().startFill();
  expect(s().phase).toBe("setup");
  s().setGiven(2, 0, "20");
  s().startFill();
  expect(s().phase).toBe("fill");
  expect(s().solution).toEqual([[12, 18, 30], [8, 12, 20], [20, 30, 50]]);
});

test("answers are checked one by one, the last one opens step 3", () => {
  enter([["12", "", "30"], ["", "", ""], ["20", "", "50"]]);
  s().startFill();
  expect(cellStatus(s(), 0, 0)).toBe("given");
  s().setAnswer(0, 1, "17");
  expect(cellStatus(s(), 0, 1)).toBe("pending");
  s().checkAnswer(0, 1);
  expect(cellStatus(s(), 0, 1)).toBe("wrong");
  s().setAnswer(0, 1, "18");
  expect(cellStatus(s(), 0, 1)).toBe("pending");
  const answers: [number, number, string][] = [
    [0, 1, "18"], [1, 0, "8"], [1, 1, "12"], [1, 2, "20"], [2, 1, "30"],
  ];
  for (const [r, c, text] of answers) {
    expect(s().phase).toBe("fill");
    s().setAnswer(r, c, text);
    s().checkAnswer(r, c);
    expect(cellStatus(s(), r, c)).toBe("correct");
  }
  expect(s().phase).toBe("explore");
});

test("the whole always contains the part", () => {
  enter([["12", "18", "30"], ["8", "12", "20"], ["20", "30", "50"]]);
  s().startFill();
  expect(s().phase).toBe("explore"); // nothing left to find
  expect(s().whole).toEqual({ r: 2, c: 2 });
  s().selectWhole(1, 2); // total of row 1
  expect(s().part).toEqual({ r: 1, c: 0 });
  s().selectPart(1, 1); // same row: the whole stays
  expect(s().whole).toEqual({ r: 1, c: 2 });
  s().selectPart(0, 1); // other row: back to the grand total
  expect(s().whole).toEqual({ r: 2, c: 2 });
  s().selectWhole(2, 0); // total of column 0
  expect(s().part).toEqual({ r: 0, c: 0 });
});

test("adding and removing categories keeps the totals last", () => {
  enter([["1", "2", "3"], ["4", "5", "9"], ["5", "7", "12"]]);
  s().addRow("C");
  expect(s().given).toEqual([
    ["1", "2", "3"], ["4", "5", "9"], ["", "", ""], ["5", "7", "12"],
  ]);
  s().addCol("D");
  expect(s().given[0]).toEqual(["1", "2", "", "3"]);
  s().removeCol(0);
  s().removeRow(0);
  expect(s().given).toEqual([["5", "", "9"], ["", "", ""], ["7", "", "12"]]);
  expect(s().rowNames).toHaveLength(2);
  s().removeRow(0); // already at the minimum
  expect(s().rowNames).toHaveLength(2);
});

test("a random table skips step 1 with names from a theme", () => {
  const before = s().rowNames;
  s().startRandom();
  s().startFill();
  expect(s().phase).toBe("fill");
  expect(s().rowNames).not.toEqual(before);
  expect(s().unit).not.toBe("");
  const rows = s().rowNames.length;
  const cols = s().colNames.length;
  expect(s().given).toHaveLength(rows + 1);
  expect(s().given[0]).toHaveLength(cols + 1);
  expect(s().given.flat().filter((text) => text !== "")).toHaveLength(rows * cols);
  const names = s().rowNames;
  s().startRandom(); // step 1 only
  expect(s().rowNames).toBe(names);
});

test("a row or column total can be the part of the grand total", () => {
  enter([["12", "18", "30"], ["8", "12", "20"], ["20", "30", "50"]]);
  s().startFill();
  s().selectWhole(0, 2); // whole: total of row 0
  s().selectPart(1, 2); // part: total of row 1
  expect(s().part).toEqual({ r: 1, c: 2 });
  expect(s().whole).toEqual({ r: 2, c: 2 }); // forced to the grand total
  s().selectPart(2, 2); // the grand total is never a part
  expect(s().part).toEqual({ r: 1, c: 2 });
  s().selectWhole(2, 2); // grand total again: the part stays
  expect(s().part).toEqual({ r: 1, c: 2 });
  s().selectWhole(2, 1); // total of column 1: the part moves inside it
  expect(s().part).toEqual({ r: 1, c: 1 });
  s().selectPart(2, 0); // part: total of column 0
  s().selectWhole(2, 1);
  expect(s().part).toEqual({ r: 0, c: 1 });
});
