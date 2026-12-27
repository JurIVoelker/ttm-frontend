import { describe, expect, test } from "bun:test";
import { sortByPosition } from "../lib/lineup";

const reported = (id: string, teamIndex: number, position: number) => ({
  id,
  fullName: id,
  position: { id, playerId: id, teamIndex, position, teamType: "ERWACHSENE" as const },
});

describe("sortByPosition", () => {
  const all = [reported("c", 2, 1), reported("b", 1, 2), reported("a", 1, 1)];

  test("orders by team first, then by position", () => {
    const sorted = sortByPosition([{ id: "c" }, { id: "b" }, { id: "a" }], all);
    expect(sorted.map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  test("puts players without a position first, like the backend", () => {
    const sorted = sortByPosition([{ id: "a" }, { id: "x" }], all);
    expect(sorted.map((p) => p.id)).toEqual(["x", "a"]);
  });
});
