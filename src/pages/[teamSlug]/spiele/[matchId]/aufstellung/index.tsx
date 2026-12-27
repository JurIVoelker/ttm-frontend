import Layout from "@/components/layout";
import LineupSelection from "@/components/lineup-selection";
import NavigationButtons from "@/components/navigation-buttons";
import OccupiedConfirmDialog, {
  OccupiedLineupPlayer,
} from "@/components/occupied-confirm-dialog";
import ReplacementPlayerDrawer from "@/components/replacement-player-drawer";
import Title from "@/components/title";
import { Badge } from "@/components/ui/badge";
import useFetchMatchById from "@/hooks/use-fetch/use-fetch-match-by-id";
import useFetchOccupiedPlayers from "@/hooks/use-fetch/use-fetch-occupied-players";
import { useFetchPlayersByTeamSlug } from "@/hooks/use-fetch/use-fetch-players-by-team-slug";
import { useFetchTeamPositions } from "@/hooks/use-fetch/use-fetch-team-positions";
import { sendRequest } from "@/lib/fetch-utils";
import { showMessage } from "@/lib/message";
import { queryClient } from "@/lib/query";
import { groupPlayersToOtherTeams } from "@/lib/team";
import { mainStore } from "@/store/main-store";
import { OccupiedPlayerDTO, SingleMatchDTO } from "@/types/match";
import { PlayerOfTeamDTO } from "@/types/player";
import { usePathname } from "next/navigation";
import { useRouter } from "next/router";
import { useState } from "react";
import { TriangleAlertIcon } from "lucide-react";
import { track } from "@/lib/umami";

type LineupErrorResponse = {
  message?: string;
  reason?:
    | "PLAYER_NOT_FOUND"
    | "PLAYER_NOT_OF_TEAM_TYPE"
    | "PLAYER_FROM_HIGHER_TEAM"
    | "PLAYER_NOT_MEMBER";
  player?: { id: string; fullName: string | null };
  playerTeamIndex?: number | null;
  matchTeamIndex?: number;
};

const getLineupErrorMessage = (
  status: number,
  data: LineupErrorResponse | null,
) => {
  const playerName = data?.player?.fullName || "Ein ausgewählter Spieler";

  switch (data?.reason) {
    case "PLAYER_FROM_HIGHER_TEAM":
      return `${playerName} spielt in einer höheren Mannschaft und darf nicht in dieser Mannschaft aufgestellt werden.`;
    case "PLAYER_NOT_OF_TEAM_TYPE":
      return `${playerName} gehört nicht zu diesem Mannschaftstyp und darf nicht aufgestellt werden.`;
    case "PLAYER_NOT_MEMBER":
      return `${playerName} ist in dieser Mannschaft gemeldet, aber kein Mitglied. Füge den Spieler zuerst der Mannschaft hinzu.`;
    case "PLAYER_NOT_FOUND":
      return "Ein ausgewählter Spieler existiert nicht mehr. Bitte lade die Seite neu.";
  }

  if (status === 403)
    return "Du hast keine Berechtigung, diese Aktion durchzuführen.";
  if (status === 401)
    return "Authentifizierung fehlgeschlagen. Bitte versuche es erneut.";
  if (status === 429)
    return "Zu viele Anfragen in kurzer Zeit. Bitte warte einen Moment und versuche es erneut.";
  return `Die Aufstellung konnte nicht gespeichert werden (${status}). Bitte versuche es erneut.`;
};

const LineupPage = () => {
  const matchId = usePathname()?.split("/")?.[3];
  const teamSlug = mainStore((state) => state.teamSlug);
  const teams = mainStore((state) => state.teams);

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [playersToConfirm, setPlayersToConfirm] = useState<
    OccupiedLineupPlayer[]
  >([]);
  const { push } = useRouter();

  const match = useFetchMatchById({ matchId });
  const players = useFetchPlayersByTeamSlug();
  const teamPositions = useFetchTeamPositions();

  const occupied = useFetchOccupiedPlayers();

  const lineup = match.data?.lineup || [];
  const occupiedPlayers = (occupied.data || []).filter(
    (o) => o.matchId === matchId,
  );

  const otherTeams = groupPlayersToOtherTeams({
    currentTeam: teams.find((t) => t.slug === teamSlug),
    allPositions: teamPositions.data?.teams || [],
    teams: teams || [],
  });

  const teamType = teams.find((t) => t.slug === teamSlug)?.type;
  const reportedPlayers =
    teamPositions.data?.teams.find((t) => t.teamType === teamType)?.players ||
    [];

  const matchQueryKey = ["match-" + teamSlug + "-" + matchId];

  const onSelectPlayerReplacementPlayers = (
    selectedPlayers: PlayerOfTeamDTO[],
  ) => {
    // The drawer also hands back regular players who are already selected
    const newPlayers = selectedPlayers.filter((p) =>
      lineup.every((lp) => lp.id !== p.id),
    );
    queryClient.setQueryData(matchQueryKey, {
      ...match.data,
      lineup: [...lineup, ...newPlayers],
    } as SingleMatchDTO);
  };

  const onRemovePlayer = (player: PlayerOfTeamDTO) => {
    queryClient.setQueryData(matchQueryKey, {
      ...match.data,
      lineup: lineup?.filter((lp) => lp.id !== player.id) || [],
    } as SingleMatchDTO);
  };

  const onSelectPlayer = (player: PlayerOfTeamDTO) => {
    const isSelected = lineup?.some((lp) => lp.id === player.id);
    if (isSelected) {
      onRemovePlayer(player);
    } else {
      queryClient.setQueryData(matchQueryKey, {
        ...match.data,
        lineup: [...(lineup || []), player],
      } as SingleMatchDTO);
    }
  };

  const getOccupiedLineupPlayers = (all: OccupiedPlayerDTO[]) =>
    lineup
      .map(({ id, fullName }) => ({
        id,
        fullName,
        occupied: all.filter((o) => o.matchId === matchId && o.playerId === id),
      }))
      .filter((p) => p.occupied.length > 0);

  const onSave = async () => {
    setLoading(true);
    // Another team may have set its lineup since this page was opened
    const { data } = await occupied.refetch();
    const occupiedLineupPlayers = getOccupiedLineupPlayers(data || []);
    if (occupiedLineupPlayers.length > 0) {
      setPlayersToConfirm(occupiedLineupPlayers);
      setConfirmOpen(true);
      setLoading(false);
      return;
    }
    await saveLineup();
  };

  const saveLineup = async () => {
    setLoading(true);
    const res = await sendRequest({
      path: `/api/match/${teamSlug}/lineup/${matchId}`,
      method: "POST",
      body: { playerIds: match.data?.lineup.map((p) => p.id) || [] },
      options: { hideMessages: true },
    });

    if (res.ok) {
      track("save-lineup");
      showMessage("Die Aufstellung wurde erfolgreich gespeichert.");
      push(`/${teamSlug}#match-card-${matchId}`);
    } else {
      track("error:save-lineup");
      const data = (await res
        .json()
        .catch(() => null)) as LineupErrorResponse | null;
      showMessage(getLineupErrorMessage(res.status, data), {
        variant: "error",
      });
    }
    setLoading(false);
  };

  return (
    <Layout>
      <Title className="mb-6">Aufstellung auswählen</Title>
      <div className="text-sm text-muted-foreground max-w-150 mb-4">
        Wähle die Spieler aus, die bei diesem Spiel spielen sollen. Anhand der
        Plaketten{" "}
        <Badge variant="positive" className="translate-y-0.5">
          Hat Zeit
        </Badge>
        {", "}
        <Badge variant="negative" className="translate-y-0.5">
          Keine Zeit
        </Badge>
        {", oder "}
        <Badge variant="neutral" className="translate-y-0.5">
          Vielleicht
        </Badge>{" "}
        kannst du sehen, ob sie Zeit haben. Spieler mit der Plakette{" "}
        <Badge variant="outline">Unbekannt</Badge> haben noch nicht abgestimmt.
        Spieler mit{" "}
        <TriangleAlertIcon
          className="inline size-4 -translate-y-px text-neutral-dark"
          aria-label="Warnzeichen"
        />{" "}
        sind zu dieser Zeit schon in einer anderen Aufstellung.
        {occupied.isError && (
          <p className="mt-2 text-neutral-dark">
            Doppelte Aufstellungen konnten nicht geprüft werden.
          </p>
        )}
      </div>
      <NavigationButtons
        onSave={onSave}
        isSaving={loading || match.isPending}
        className="mt-2"
        backNavigation={`/${teamSlug}#match-card-${matchId}`}
      />
      <LineupSelection
        match={match.data}
        players={players.data?.players}
        reportedPlayers={reportedPlayers}
        occupiedPlayers={occupiedPlayers}
        onSelectPlayer={onSelectPlayer}
        onRemovePlayer={onRemovePlayer}
      />
      <ReplacementPlayerDrawer
        selectedPlayers={lineup}
        occupiedPlayers={occupiedPlayers}
        teams={otherTeams}
        onSelectPlayers={onSelectPlayerReplacementPlayers}
        className="mt-6"
      />
      <OccupiedConfirmDialog
        open={confirmOpen}
        players={playersToConfirm}
        onOpenChange={setConfirmOpen}
        onConfirm={saveLineup}
      />
    </Layout>
  );
};

export default LineupPage;
