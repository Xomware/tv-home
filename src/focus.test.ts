import { describe, expect, it } from "vitest";
import { move } from "./focus";

const rows = [[300, 700], [], [100, 300, 500, 700, 900], [200, 600, 1000]];

describe("move", () => {
  it("steps left and right within a row and stops at the ends", () => {
    expect(move(rows, { row: 2, col: 0 }, "left")).toEqual({ row: 2, col: 0 });
    expect(move(rows, { row: 2, col: 0 }, "right")).toEqual({ row: 2, col: 1 });
    expect(move(rows, { row: 2, col: 4 }, "right")).toEqual({ row: 2, col: 4 });
  });

  it("goes down to the nearest item by centre", () => {
    expect(move(rows, { row: 2, col: 3 }, "down")).toEqual({ row: 3, col: 1 });
    expect(move(rows, { row: 2, col: 4 }, "down")).toEqual({ row: 3, col: 2 });
  });

  it("skips empty rows going up", () => {
    expect(move(rows, { row: 2, col: 3 }, "up")).toEqual({ row: 0, col: 1 });
  });

  it("stays put past the first and last rows", () => {
    expect(move(rows, { row: 0, col: 1 }, "up")).toEqual({ row: 0, col: 1 });
    expect(move(rows, { row: 3, col: 0 }, "down")).toEqual({ row: 3, col: 0 });
  });
});
