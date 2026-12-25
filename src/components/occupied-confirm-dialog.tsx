import { formatOccupiedMatch } from "@/lib/match";
import { OccupiedPlayerDTO } from "@/types/match";
import { TriangleAlertIcon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

export type OccupiedLineupPlayer = {
  id: string;
  fullName: string;
  occupied: OccupiedPlayerDTO[];
};

const OccupiedConfirmDialog = ({
  open,
  players,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  players: OccupiedLineupPlayer[];
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) => (
  <AlertDialog open={open} onOpenChange={onOpenChange}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Doppelt aufgestellt</AlertDialogTitle>
        <AlertDialogDescription>
          Zwischen den Spielbeginnen liegen weniger als 4 Stunden. Sprich dich
          am besten mit der anderen Mannschaft ab.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <ul className="space-y-2 max-h-[40vh] overflow-y-auto text-sm text-neutral-dark">
        {players.map((player) => (
          <li
            key={player.id}
            className="flex gap-2 rounded-md border border-neutral-border bg-neutral-light px-3 py-2"
          >
            <TriangleAlertIcon className="size-4 shrink-0 mt-0.5" aria-hidden />
            <div>
              <div className="font-semibold">{player.fullName}</div>
              {player.occupied.map(({ otherMatch }) => (
                <div key={otherMatch.id}>
                  {formatOccupiedMatch(otherMatch)} gegen {otherMatch.enemyName}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <AlertDialogFooter>
        <AlertDialogCancel>Auswahl ändern</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm}>
          Trotzdem speichern
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default OccupiedConfirmDialog;
