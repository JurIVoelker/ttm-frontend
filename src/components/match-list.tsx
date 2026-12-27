import {
  Availability,
  MatchAvailabilityVote,
  MatchDTO,
  MatchesDTO,
  OccupiedPlayerDTO,
} from "@/types/match";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button, buttonVariants } from "./ui/button";
import { MoreHorizontal, PlusIcon, XIcon } from "lucide-react";
import { Badge } from "./ui/badge";
import {
  Copy01Icon,
  HelpCircleIcon,
  LeftToRightListNumberIcon,
  Location01Icon,
  PencilEdit02Icon,
  Tick01Icon,
} from "hugeicons-react";
import { useState } from "react";
import {
  isAdmin,
  isLeader,
  isLeaderOfTeam,
  isPlayerOfTeam,
} from "@/lib/permission";
import useAuthStore from "@/hooks/use-auth-store";
import { useQueryClient } from "@tanstack/react-query";
import MatchBoard from "./match-board";
import OccupiedHint from "./occupied-hint";
import useFetchOccupiedPlayers from "@/hooks/use-fetch/use-fetch-occupied-players";
import GameAvailabilityDialog from "./game-availability-dialog";
import { PlayerOfTeamDTO } from "@/types/player";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Separator } from "./ui/separator";
import { getInfoTextString } from "@/lib/match";
import { showMessage } from "@/lib/message";
import { useRouter } from "next/router";
import { mainStore } from "@/store/main-store";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { sendRequest } from "@/lib/fetch-utils";
import { authStore } from "@/store/auth-store";
import { track } from "@/lib/umami";

interface MatchListProps {
  matches: MatchesDTO;
  allPlayers: PlayerOfTeamDTO[];
}

const MatchList = ({
  matches,
  allPlayers,
  saveVote,
}: MatchListProps & {
  saveVote: (availability: Availability, matchId: string) => Promise<void>;
}) => {
  const teamSlug = mainStore((state) => state.teamSlug);
  // Stays empty for players
  const { data: occupiedPlayers = [] } = useFetchOccupiedPlayers();

  return (
    <div className="space-y-4 pb-6 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 md:space-y-0">
      {matches.map((match) => (
        <MatchListItem
          key={match.id}
          match={match}
          allPlayers={allPlayers}
          occupiedPlayers={occupiedPlayers.filter(
            (o) => o.matchId === match.id,
          )}
          saveVote={(availability) => saveVote(availability, match.id)}
        />
      ))}
      {isLeaderOfTeam() && (
        <Link
          href={`${teamSlug}/spiele/neu`}
          className="rounded-2xl animate-pop-in-subtle"
        >
          <Card className="net-tile flex justify-center items-center hover:bg-secondary/70 h-full min-h-40">
            <PlusIcon className="text-primary" />
          </Card>
        </Link>
      )}
    </div>
  );
};

const MatchListItem = ({
  match,
  allPlayers,
  occupiedPlayers,
  saveVote,
}: {
  match: MatchDTO;
  allPlayers: PlayerOfTeamDTO[];
  occupiedPlayers: OccupiedPlayerDTO[];
  saveVote: (availability: Availability, matchId: string) => Promise<void>;
}) => {
  const { authStore } = useAuthStore();

  const playersVote = match.matchAvailabilityVotes.find(
    (vote) => vote.playerId === authStore?.jwtDecoded?.player?.id,
  );

  return (
    <Card
      id={`match-card-${match.id}`}
      className="rounded-2xl animate-pop-in-subtle pt-0 gap-2 overflow-hidden"
    >
      <MatchBoard
        time={match.time}
        isHomeGame={match.isHomeGame}
        isCup={match.type === "CUP"}
      />
      <MatchCardHeader
        title={match.enemyName}
        match={match}
        allPlayers={allPlayers}
      />
      <CardContent className="space-y-4">
        <MatchInfo match={match} />
        <LineupInfo match={match} occupiedPlayers={occupiedPlayers} />
      </CardContent>
      {match.lineup.length === 0 && (
        <MatchAvailability
          defaultValue={playersVote?.availability}
          votes={match.matchAvailabilityVotes}
          allPlayers={allPlayers}
          matchId={match.id}
          saveVote={(availability) => saveVote(availability, match.id)}
        />
      )}
    </Card>
  );
};

const MatchCardHeader = ({
  title,
  match,
  allPlayers,
}: {
  title: string;
  match: MatchDTO;
  allPlayers: PlayerOfTeamDTO[];
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const { push } = useRouter();
  const queryClient = useQueryClient();

  const onCopy = () => {
    const text = getInfoTextString(match, allPlayers);
    if (!text) {
      showMessage("Fehler beim Erstellen des Infotextes");
      return;
    }
    navigator.clipboard.writeText(text);
    showMessage("Infotext in die Zwischenablage kopiert");
    track("copy-info-text");
  };
  const onEditMatch = () => {
    const teamSlug = mainStore.getState().teamSlug;
    push(`${teamSlug}/spiele/${match.id}/bearbeiten`);
  };
  const onEditLineup = () => {
    const teamSlug = mainStore.getState().teamSlug;
    push(`${teamSlug}/spiele/${match.id}/aufstellung`);
  };
  const onDeleteMatch = async () => {
    setIsOpen(false);
    const teamSlug = mainStore.getState().teamSlug;
    const response = await sendRequest({
      method: "DELETE",
      path: `/api/match/${teamSlug}/${match.id}`,
    });
    if (response.ok) {
      track("delete-match");
      showMessage("Spiel erfolgreich gelöscht");
      queryClient.invalidateQueries({ queryKey: [`fetch-matches-${teamSlug}`] });
      queryClient.invalidateQueries({
        queryKey: [`occupied-players-${teamSlug}`],
      });
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <CardHeader className="pt-3">
        {!isLeaderOfTeam() && (
          // The badges sit right of the title and wrap below it if they don't fit
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-4 -mb-1">
            <CardTitle className="flex min-h-8 items-center">{title}</CardTitle>
            <MatchBadges match={match} />
          </div>
        )}
        {isLeaderOfTeam() && (
          <CardTitle className="flex justify-between h-8 items-center">
            <span>{title}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-sm" variant="secondary" aria-label="Spieloptionen">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60 p-2">
                <DropdownMenuItem
                  onClick={onCopy}
                  disabled={match.lineup.length === 0}
                >
                  <Copy01Icon strokeWidth={2} />
                  Infotext kopieren
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEditMatch}>
                  <PencilEdit02Icon strokeWidth={2} />
                  Spieldaten anpassen
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEditLineup}>
                  <LeftToRightListNumberIcon strokeWidth={2} />
                  Aufstellung bearbeiten
                </DropdownMenuItem>
                <Separator className="my-1" />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setIsOpen(true)}
                >
                  <XIcon strokeWidth={2} />
                  Spiel löschen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardTitle>
        )}
      </CardHeader>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Spiel gegen {match?.enemyName} löschen
          </AlertDialogTitle>
          <AlertDialogDescription>
            Bist du dir sicher, dass du das Spiel löschen möchtest?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Abbrechen</AlertDialogCancel>
          <AlertDialogAction onClick={onDeleteMatch}>
            Spiel löschen
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const MatchBadges = ({ match }: { match: MatchDTO }) => (
  <div className="flex gap-2">
    <Badge variant={match.isHomeGame ? "default" : "secondary"}>
      {match.isHomeGame ? "Heimspiel" : "Auswärtsspiel"}
    </Badge>
    {match.type === "CUP" && <Badge variant="ball">Pokalspiel</Badge>}
  </div>
);

const MatchInfo = ({ match }: { match: MatchDTO }) => (
  <div className="space-y-2">
    {/* Without the context menu, the badges are part of the card header */}
    {isLeaderOfTeam() && (
      <div className="mb-3">
        <MatchBadges match={match} />
      </div>
    )}
    <MatchInfoItem
      Icon={Location01Icon}
      content={`${match.location?.hallName || "Unbekannt"}, ${match.location?.city || "Unbekannt"}, ${match.location?.streetAddress || "Unbekannt"}`}
    />
  </div>
);

const MatchInfoItem = ({
  Icon,
  content,
}: {
  Icon: React.ComponentType<React.ComponentProps<typeof Location01Icon>>;
  content: React.ReactNode;
}) => {
  return (
    <div className="flex gap-1.5 text-sm items-center">
      <Icon className="shrink-0 size-5 text-muted-foreground" strokeWidth={2} />
      <div>{content}</div>
    </div>
  );
};

const LineupInfo = ({
  match,
  occupiedPlayers,
}: {
  match: MatchDTO;
  occupiedPlayers: OccupiedPlayerDTO[];
}) => {
  const { lineup } = match;
  const noLineup = lineup.length === 0;
  const showSelectLineup = noLineup && isLeaderOfTeam();
  const showNoLineup = !showSelectLineup && noLineup;

  const authStore = useAuthStore();
  const playerId = authStore.authStore.jwtDecoded?.player?.id;

  return (
    <div>
      <h3 className="text-sm font-semibold">Aufstellung</h3>
      {showSelectLineup && (
        <div className="mt-2 text-sm text-muted-foreground">
          Keine Aufstellung vorhanden. Wähle eine Aufstellung aus.
          <Link
            href={`${mainStore.getState().teamSlug}/spiele/${match.id}/aufstellung`}
            className={cn(
              "w-full mt-2",
              buttonVariants({
                variant: "secondary",
              }),
            )}
          >
            <LeftToRightListNumberIcon />
            Auswählen
          </Link>
        </div>
      )}
      {showNoLineup && (
        <div className="mt-2 text-sm text-muted-foreground">
          Noch keine Aufstellung vom Mannschaftsführer ausgewählt.
        </div>
      )}
      {!noLineup && (
        <div className="space-y-1 mt-2">
          {lineup.map((p, i) => (
            <div className="flex items-start gap-1.5" key={p.id}>
              <div
                className={cn(
                  "size-5.5 shrink-0 flex items-center justify-center rounded-(--chip-radius) text-xs font-semibold tabular-nums",
                  p.id !== playerId && "bg-secondary text-secondary-foreground",
                  p.id === playerId && "bg-ball text-ball-foreground",
                )}
              >
                {i + 1}
              </div>
              <div className="text-sm">
                {p.id === playerId ? "Du" : p.fullName}
                <OccupiedHint
                  occupied={occupiedPlayers.filter((o) => o.playerId === p.id)}
                  prefix="Auch "
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MatchAvailability = ({
  defaultValue,
  allPlayers,
  votes,
  matchId,
  saveVote,
}: {
  defaultValue?: Availability;
  votes: MatchAvailabilityVote[];
  allPlayers: PlayerOfTeamDTO[];
  matchId: string;
  saveVote: (availability: Availability) => Promise<void>;
}) => {
  const [availability, setAvailability] = useState<Availability>(
    defaultValue || "NOT_RESPONDED",
  );
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (prevDefault !== defaultValue && defaultValue) {
    setPrevDefault(defaultValue);
    setAvailability(defaultValue);
  }

  const leader = isLeader();
  const playerOfTeam = isPlayerOfTeam();
  const admin = isAdmin();
  const leaderButNotPlayer = leader && !playerOfTeam;
  const hideContent = !playerOfTeam && !admin && !leader;

  const { push } = useRouter();

  if (hideContent) return null;

  const onVote = async (availabilityVote: Availability) => {
    const prevVal = availability;
    if (prevVal === availabilityVote) return;
    setAvailability(availabilityVote);
    saveVote(availabilityVote);

    const response = await sendRequest({
      method: "POST",
      path: `/api/match/${mainStore.getState().teamSlug}/vote/${matchId}`,
      body: { availability: availabilityVote },
    });

    if (!response.ok) {
      setAvailability(prevVal);
      track("error:vote", { status: String(response.status) });
      if (response.status === 403) {
        if (authStore.getState().inviteToken) {
          showMessage(
            "Es ist ein Fehler aufgetreten. Bitte melde dich erneut an.",
            { variant: "error" },
          );
          push(
            `/${mainStore.getState().teamSlug}/login?inviteToken=${authStore.getState().inviteToken}`,
          );
        } else {
          showMessage("Es ist ein Fehler aufgetreten.", { variant: "error" });
          // TODO logout user and show message
        }
      }
    } else {
      track("vote");
    }
  };

  return (
    <CardFooter className="block mt-2">
      <h3 className="text-sm font-semibold mb-3">
        {leaderButNotPlayer
          ? "Abstimmungen der Spieler"
          : "Hast du Zeit zu spielen?"}
      </h3>
      {playerOfTeam && (
        <div className="flex gap-2 mb-2">
          <Button
            className="grow gap-1 px-2 has-[>svg]:px-2"
            variant={availability === "AVAILABLE" ? "positive" : "outline"}
            onClick={() => onVote("AVAILABLE")}
            aria-pressed={availability === "AVAILABLE"}
          >
            <Tick01Icon strokeWidth={2} />
            Ja
          </Button>
          <Button
            className="grow gap-1 px-2 has-[>svg]:px-2"
            variant={availability === "UNKNOWN" ? "neutral" : "outline"}
            onClick={() => onVote("UNKNOWN")}
            aria-pressed={availability === "UNKNOWN"}
          >
            <HelpCircleIcon strokeWidth={2} />
            Vielleicht
          </Button>
          <Button
            className="grow gap-1 px-2 has-[>svg]:px-2"
            variant={availability === "UNAVAILABLE" ? "negative" : "outline"}
            onClick={() => onVote("UNAVAILABLE")}
            aria-pressed={availability === "UNAVAILABLE"}
          >
            <XIcon strokeWidth={2} />
            Nein
          </Button>
        </div>
      )}
      <GameAvailabilityDialog allPlayers={allPlayers} votes={votes} />
    </CardFooter>
  );
};

export default MatchList;
