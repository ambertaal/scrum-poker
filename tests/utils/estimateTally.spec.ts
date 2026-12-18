import { describe, expect, test } from "vitest";
import { getEstimateTally } from "@/utils/getEstimateCounts";
import { ESTIMATE_OPTIONS, type EstimateOption } from "@/types/estimates";
import type { PlayerEstimate, PlayerRole, UUID } from "@/types/player";

let nextId = 0;
const p = (
  name: string,
  estimate: EstimateOption | null,
  role: PlayerRole = "player"
): PlayerEstimate => ({
  id: `00000000-0000-0000-0000-${String(nextId++).padStart(12, "0")}` as UUID,
  name,
  estimate,
  role
});

describe("getEstimateTally", () => {
  test("orders ☕, ?, then numeric low to high", () => {
    const tally = getEstimateTally(
      [
        p("A", "13"),
        p("B", "?"),
        p("C", "2"),
        p("D", "☕"),
        p("E", "100"),
        p("F", "0")
      ],
      ESTIMATE_OPTIONS
    );
    expect(tally.map((t) => t.estimate)).toEqual([
      "☕",
      "?",
      "0",
      "2",
      "13",
      "100"
    ]);
  });

  test("counts and names per estimate, in room order", () => {
    const tally = getEstimateTally(
      [p("Ann", "5"), p("Bob", "3"), p("Cas", "5")],
      ESTIMATE_OPTIONS
    );
    expect(tally).toEqual([
      { estimate: "3", count: 1, names: ["Bob"] },
      { estimate: "5", count: 2, names: ["Ann", "Cas"] }
    ]);
  });

  test("skips players without estimate and spectators", () => {
    const tally = getEstimateTally(
      [p("Ann", null), p("Spec", "8", "spectator"), p("Bob", "8")],
      ESTIMATE_OPTIONS
    );
    expect(tally).toEqual([{ estimate: "8", count: 1, names: ["Bob"] }]);
  });

  test("empty when nobody estimated", () => {
    expect(getEstimateTally([], ESTIMATE_OPTIONS)).toEqual([]);
  });
});
