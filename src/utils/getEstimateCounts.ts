import type { EstimateOption } from "@/types/estimates";
import { isPlayer, type PlayerEstimate } from "@/utils/getRoomPlayers";
import { isNonNull } from "@/lib/utils";

/**
 * Returns a count per estimate option.
 * Spectators never count.
 */
export const getEstimateCounts = (
  participants: Readonly<PlayerEstimate>[],
  options: readonly EstimateOption[]
): Record<EstimateOption, number> => {
  const counts = {} as Record<EstimateOption, number>;

  options.forEach((option) => {
    counts[option] = 0;
  });

  participants.filter(isPlayer).forEach((player) => {
    if (
      player.estimate != null &&
      Object.prototype.hasOwnProperty.call(counts, player.estimate)
    ) {
      counts[player.estimate] += 1;
    }
  });

  return counts;
}

/**
 * Confetti should show when:
 * - reveal is true
 * - at least 2 players (spectators excluded)
 * - every player has an estimate
 * - all estimates are the same
 */
export const shouldShowConfetti =(
  participants: Readonly<PlayerEstimate>[],
  revealEstimates: boolean
): boolean => {
  if (!revealEstimates) return false;

  const players = participants.filter(isPlayer);
  const estimates = players
    .map((player) => player.estimate)
    .filter(isNonNull);

  const hasAtLeastTwoPlayers = players.length >= 2;
  const everyoneHasEstimated = estimates.length === players.length;
  const uniqueEstimates = new Set(estimates);

  return (
    hasAtLeastTwoPlayers &&
    everyoneHasEstimated &&
    uniqueEstimates.size === 1
  );
}
