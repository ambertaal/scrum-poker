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
};

/**
 * Confetti should show when:
 * - reveal is true
 * - at least 2 players gave an estimate (spectators excluded)
 * - all given estimates are the same
 *
 * Players who did not estimate don't block confetti: consensus is
 * measured among those who voted.
 */
export const shouldShowConfetti = (
  participants: Readonly<PlayerEstimate>[],
  revealEstimates: boolean
): boolean => {
  if (!revealEstimates) return false;

  const estimates = participants
    .filter(isPlayer)
    .map((player) => player.estimate)
    .filter(isNonNull);

  return estimates.length >= 2 && new Set(estimates).size === 1;
};

export type EstimateTally = {
  estimate: EstimateOption;
  count: number;
  /** Names of the players who picked this estimate, in room order. */
  names: string[];
};

/** Special cards come first, in this order; numeric cards follow, low to high. */
const SPECIAL_ORDER: readonly EstimateOption[] = ["☕", "?"];

const compareEstimates = (a: EstimateOption, b: EstimateOption): number => {
  const specialA = SPECIAL_ORDER.indexOf(a);
  const specialB = SPECIAL_ORDER.indexOf(b);
  if (specialA !== -1 || specialB !== -1) {
    if (specialA === -1) return 1;
    if (specialB === -1) return -1;
    return specialA - specialB;
  }
  return parseFloat(a) - parseFloat(b);
};

/**
 * Estimates that were given at least once, with who gave them.
 * Order: ☕, ?, then numeric estimates from low to high.
 * Spectators never count.
 */
export const getEstimateTally = (
  participants: readonly Readonly<PlayerEstimate>[],
  options: readonly EstimateOption[]
): EstimateTally[] => {
  const namesByEstimate = new Map<EstimateOption, string[]>();

  participants.filter(isPlayer).forEach(({ estimate, name }) => {
    if (estimate == null || !options.includes(estimate)) return;
    const names = namesByEstimate.get(estimate) ?? [];
    names.push(name);
    namesByEstimate.set(estimate, names);
  });

  return [...namesByEstimate.entries()]
    .map(([estimate, names]) => ({ estimate, count: names.length, names }))
    .sort((a, b) => compareEstimates(a.estimate, b.estimate));
};
