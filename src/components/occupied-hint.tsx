import { formatOccupiedMatch } from "@/lib/match";
import { cn } from "@/lib/utils";
import { OccupiedPlayerDTO } from "@/types/match";
import { TriangleAlertIcon } from "lucide-react";

/** Lists the other matches a player is already in the lineup of at the same time. */
const OccupiedHint = ({
  occupied,
  highlighted,
  prefix = "",
}: {
  occupied: OccupiedPlayerDTO[];
  /** For rows with a primary background, i.e. selected players */
  highlighted?: boolean;
  prefix?: string;
}) =>
  occupied.map(({ otherMatch }) => (
    <span
      key={otherMatch.id}
      className={cn(
        "flex w-fit items-center gap-1 text-[0.8125rem] leading-4.5 text-neutral-dark",
        highlighted &&
          "rounded-sm bg-neutral-light dark:bg-background px-1.5 py-0.5",
      )}
    >
      <TriangleAlertIcon className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">Schon aufgestellt: </span>
      {prefix}
      {formatOccupiedMatch(otherMatch)}
    </span>
  ));

export default OccupiedHint;
