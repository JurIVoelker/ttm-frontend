import { mainStore } from "@/store/main-store";
import { OccupiedPlayerDTO } from "@/types/match";
import useAuthStore from "../use-auth-store";
import { useFetchData } from "./use-fetch";

/**
 * Players who are already in the lineup of another match at the same time. Only
 * for leaders of the current team and admins; everyone else gets no data.
 */
const useFetchOccupiedPlayers = () => {
  const teamSlug = mainStore((state) => state.teamSlug);
  const { jwtDecoded } = useAuthStore().authStore;

  const isPermitted = Boolean(
    teamSlug &&
      (jwtDecoded?.roles.includes("admin") ||
        (jwtDecoded?.roles.includes("leader") &&
          jwtDecoded.leader?.teams.includes(teamSlug))),
  );

  const result = useFetchData<OccupiedPlayerDTO[]>({
    method: "GET",
    path: `/api/match/${teamSlug}/occupied-players`,
    ready: isPermitted,
    queryKey: "occupied-players-" + teamSlug,
    // Only an additional hint: a failure must not raise a toast on every page
    hideMessages: true,
  });

  // The query cache is persisted and may still hold data of a previous login
  return { ...result, data: isPermitted ? result.data : undefined };
};

export default useFetchOccupiedPlayers;
