import { cn } from "@/lib/utils";
import { sortByPosition } from "@/lib/lineup";
import { OccupiedPlayerDTO, SingleMatchDTO } from "@/types/match";
import { PlayerOfTeamDTO } from "@/types/player";
import { PlusIcon, XIcon } from "lucide-react";
import OccupiedHint from "./occupied-hint";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const LineupSelection = ({
  match,
  players,
  reportedPlayers,
  occupiedPlayers,
  onSelectPlayer,
  onRemovePlayer,
}: {
  match?: SingleMatchDTO | null;
  players?: PlayerOfTeamDTO[];
  /** All reported players of the team type, for the order of the lineup */
  reportedPlayers: PlayerOfTeamDTO[];
  /** Players in overlapping matches, limited to this match */
  occupiedPlayers: OccupiedPlayerDTO[];
  onSelectPlayer: (player: PlayerOfTeamDTO) => void;
  onRemovePlayer: (player: PlayerOfTeamDTO) => void;
}) => {
  const replacementPlayers = match?.lineup?.filter((lp) =>
    players?.every((p) => p.id !== lp.id),
  );

  const sortedPlayers = sortByPosition(players ?? [], reportedPlayers);
  const ranking = sortByPosition(match?.lineup ?? [], reportedPlayers).map(
    (p) => p.id,
  );
  const getRank = (id: string) => ranking.indexOf(id) + 1;

  return (
    <>
      <div className="text-sm space-y-1.5 mt-2">
        {sortedPlayers.map((p) => {
          const isSelected = match?.lineup?.some((lp) => lp.id === p.id);
          const availability =
            match?.matchAvailabilityVotes.find((vote) => vote.playerId === p.id)
              ?.availability || "NOT_RESPONDED";

          return (
            <button
              key={p.id}
              aria-pressed={isSelected}
              className={cn(
                "rounded-md w-full py-1.5 px-1.5 bg-background text-left border flex gap-1.5 items-center",
                isSelected &&
                  "bg-primary text-primary-foreground border-primary",
              )}
              onClick={() => {
                onSelectPlayer(p);
              }}
            >
              {isSelected && <Rank value={getRank(p.id)} />}
              <PlusIcon
                className={cn(
                  "shrink-0 size-5 animate-fade-in-rotate",
                  isSelected && "hidden",
                )}
                strokeWidth={2}
              />
              <span className="min-w-0 space-y-0.5">
                <span className="block">{p.fullName}</span>
                <OccupiedHint
                  occupied={occupiedPlayers.filter((o) => o.playerId === p.id)}
                  highlighted={isSelected}
                />
              </span>
              {availability === "AVAILABLE" && (
                <Badge
                  variant="positive"
                  className="ml-auto shrink-0 transition-none"
                  transparent={isSelected}
                >
                  Hat Zeit
                </Badge>
              )}
              {availability === "UNAVAILABLE" && (
                <Badge
                  variant="negative"
                  className="ml-auto shrink-0 transition-none"
                  transparent={isSelected}
                >
                  Keine Zeit
                </Badge>
              )}
              {availability === "UNKNOWN" && (
                <Badge
                  variant="neutral"
                  className="ml-auto shrink-0 transition-none"
                  transparent={isSelected}
                >
                  Vielleicht
                </Badge>
              )}
              {availability === "NOT_RESPONDED" && (
                <Badge
                  variant="outline"
                  className="ml-auto shrink-0 transition-none"
                  transparent={isSelected}
                >
                  Unbekannt
                </Badge>
              )}
            </button>
          );
        })}
        {sortByPosition(replacementPlayers ?? [], reportedPlayers).map((p) => (
          <div key={p.id} className="flex gap-1.5">
            <div className="bg-primary text-primary-foreground grow rounded-md flex items-center px-1.5 py-1.5 gap-1">
              <Rank value={getRank(p.id)} />
              <span className="min-w-0 space-y-0.5">
                <span className="block">{p.fullName} (Ersatz)</span>
                <OccupiedHint
                  occupied={occupiedPlayers.filter((o) => o.playerId === p.id)}
                  highlighted
                />
              </span>
            </div>
            <Button size="icon" onClick={() => onRemovePlayer(p)}>
              <XIcon />
            </Button>
          </div>
        ))}
      </div>
    </>
  );
};

const Rank = ({ value }: { value: number }) => (
  <span
    key={value}
    className="shrink-0 size-5 flex items-center justify-center rounded-(--chip-radius) bg-ball text-ball-foreground text-xs font-semibold tabular-nums animate-pop-in"
  >
    {value}
  </span>
);

export default LineupSelection;
