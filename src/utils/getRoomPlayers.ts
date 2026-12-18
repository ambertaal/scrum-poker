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
): { estimated: number; total: number } => {
  const players = getPlayers(participants);
  return {
    estimated: players.filter((p) => p.estimate != null).length,
    total: players.length
  };
};

/** e.g. "5 of 6 players have picked a card" (singular-aware). */
export const formatEstimateProgress = ({
  estimated,
  total
}: {
  estimated: number;
  total: number;
}): string =>
  `${estimated} of ${total} ${total === 1 ? "player" : "players"} ${
    estimated === 1 || total === 1 ? "has" : "have"
  } picked a card`;
