import { PlayerOfTeamDTO } from "@/types/player";

/**
 * Sorts players by playing strength within a team type. Has to match sortLineup in
 * the backend (match-service.ts), so the shown ranks are the ones after saving.
 */
export const sortByPosition = <T extends { id: string }>(
  players: T[],
  /** All reported players of the team type */
  reported: PlayerOfTeamDTO[],
): T[] => {
  const priorities = new Map(
    reported.map(({ id, position }) => [
      id,
      (position?.teamIndex ?? 0) * 1000 + (position?.position ?? 0),
    ]),
  );
  const priority = ({ id }: T) => priorities.get(id) ?? 0;
  return players.toSorted((a, b) => priority(a) - priority(b));
};
