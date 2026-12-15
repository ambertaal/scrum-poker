import { describe, expect, test } from "vitest";
import {
  formatEstimateProgress,
  getEstimateProgress,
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

describe("formatEstimateProgress", () => {
  test("plural", () => {
    expect(formatEstimateProgress({ estimated: 5, total: 6 })).toBe(
      "5 of 6 players have picked a card"
    );
  });

  test("one player estimated", () => {
    expect(formatEstimateProgress({ estimated: 1, total: 6 })).toBe(
      "1 of 6 players has picked a card"
    );
  });

  test("single player", () => {
    expect(formatEstimateProgress({ estimated: 0, total: 1 })).toBe(
      "0 of 1 player has picked a card"
    );
  });
});
