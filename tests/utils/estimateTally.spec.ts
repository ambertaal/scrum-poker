import { describe, expect, test } from "vitest";
import { getSortedEstimateTally } from "@/utils/getEstimateCounts";
import { ESTIMATE_OPTIONS } from "@/types/estimates";

describe("getSortedEstimateTally", () => {
  test("drops zero counts and sorts by count, most first", () => {
    const tally = getSortedEstimateTally(
      { "3": 1, "5": 4, "8": 2, "13": 0 },
      ESTIMATE_OPTIONS
    );
    expect(tally).toEqual([
      { estimate: "5", count: 4 },
      { estimate: "8", count: 2 },
      { estimate: "3", count: 1 }
    ]);
  });

  test("ties keep card order", () => {
    const tally = getSortedEstimateTally(
      { "☕": 2, "1": 2, "13": 2 },
      ESTIMATE_OPTIONS
    );
    expect(tally.map((t) => t.estimate)).toEqual(["1", "13", "☕"]);
  });

  test("empty when nobody estimated", () => {
    expect(getSortedEstimateTally({}, ESTIMATE_OPTIONS)).toEqual([]);
  });
});
