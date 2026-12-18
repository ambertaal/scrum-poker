import type {
  UUID,
  PlayerEstimate,
  PlayersById,
  PlayerRole
} from "@/types/player";
import { DEFAULT_ROLE, isPlayerRole } from "@/types/player";
import { isNonNull } from "@/lib/utils";

export type { PlayerEstimate, PlayersById };

/** Returns the role of a participant; records without a valid role are players. */
export const getRole = (player: Pick<PlayerEstimate, "role">): PlayerRole =>
  isPlayerRole(player.role) ? player.role : DEFAULT_ROLE;

/** True when the participant is a player: picks a card and counts towards results. */
export const isPlayer = (player: Pick<PlayerEstimate, "role">): boolean =>
  getRole(player) === "player";

/**
 * Maps roomPlayerIds + allPlayers to a clean array of PlayerEstimate.
 * Every returned item has an explicit role.
 */
export const mapRoomPlayers = (
  roomPlayerIds: UUID[],
  allPlayers: PlayersById
): PlayerEstimate[] => {
  return roomPlayerIds
    .map((id) => {
      const player = allPlayers[id];
      if (!player) return null;

      const role = getRole(player);

      return {
        id,
        name: player.name,
        // A spectator never has an estimate, even if stale data says otherwise
        estimate: role === "player" ? (player.estimate ?? null) : null,
        role
      };
    })
    .filter(isNonNull);
};

/** Only the participants with role "player". */
export const getPlayers = (
  participants: readonly PlayerEstimate[]
): PlayerEstimate[] => participants.filter(isPlayer);

/** Only the participants that watch. */
export const getSpectators = (
  participants: readonly PlayerEstimate[]
): PlayerEstimate[] =>
  participants.filter((participant) => !isPlayer(participant));

/** How many players have picked a card, out of all players. */
export const getEstimateProgress = (
  participants: readonly PlayerEstimate[]
): EstimateProgress => {
  const players = getPlayers(participants);
  return {
    estimated: players.filter((p) => p.estimate != null).length,
    total: players.length
  };
};

export type EstimateProgress = { estimated: number; total: number };

const playersOf = ({ estimated, total }: EstimateProgress): string =>
  `${estimated} of ${total} ${total === 1 ? "player" : "players"}`;

/** Before reveal, e.g. "4 of 10 players picked a card". */
export const formatPickedProgress = (progress: EstimateProgress): string =>
  `${playersOf(progress)} picked a card`;

/** After reveal, e.g. "4 of 10 players estimated". */
export const formatEstimatedProgress = (progress: EstimateProgress): string =>
  `${playersOf(progress)} estimated`;

/** Share of players that picked a card, 0–100; 0 for an empty room. */
export const getProgressPercent = ({
  estimated,
  total
}: EstimateProgress): number =>
  total > 0 ? Math.min(100, Math.max(0, (estimated / total) * 100)) : 0;
