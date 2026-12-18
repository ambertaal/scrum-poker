import { describe, expect, test } from "vitest";
import {
  formatEstimatedProgress,
  formatPickedProgress,
  getEstimateProgress,
  getProgressPercent,
  type PlayerEstimate
} from "@/utils/getRoomPlayers";
import type { UUID } from "@/types/player";

const p = (
  id: string,
  estimate: PlayerEstimate["estimate"],
  role: PlayerEstimate["role"] = "player"
): PlayerEstimate => ({ id: id as UUID, name: id, estimate, role });

describe("getEstimateProgress", () => {
  test("counts players with an estimate, ignores spectators", () => {
    const participants = [
      p("a", "5"),
      p("b", null),
      p("c", "8"),
      p("d", null, "spectator")
    ];
    expect(getEstimateProgress(participants)).toEqual({
      estimated: 2,
      total: 3
    });
  });

  test("empty room", () => {
    expect(getEstimateProgress([])).toEqual({ estimated: 0, total: 0 });
  });
});

describe("formatPickedProgress", () => {
  test("plural", () => {
    expect(formatPickedProgress({ estimated: 4, total: 10 })).toBe(
      "4 of 10 players picked a card"
    );
  });

  test("single player", () => {
    expect(formatPickedProgress({ estimated: 0, total: 1 })).toBe(
      "0 of 1 player picked a card"
    );
  });
});

describe("formatEstimatedProgress", () => {
  test("plural", () => {
    expect(formatEstimatedProgress({ estimated: 4, total: 10 })).toBe(
      "4 of 10 players estimated"
    );
  });

  test("single player", () => {
    expect(formatEstimatedProgress({ estimated: 1, total: 1 })).toBe(
      "1 of 1 player estimated"
    );
  });
});

describe("getProgressPercent", () => {
  test.each([
    [0, 10, 0],
    [4, 10, 40],
    [1, 3, 100 / 3],
    [10, 10, 100]
  ])("%i of %i players is %d%%", (estimated, total, expected) => {
    expect(getProgressPercent({ estimated, total })).toBeCloseTo(expected);
  });

  test("empty room is 0, not NaN", () => {
    expect(getProgressPercent({ estimated: 0, total: 0 })).toBe(0);
  });

  test("never above 100", () => {
    expect(getProgressPercent({ estimated: 5, total: 4 })).toBe(100);
  });
});
