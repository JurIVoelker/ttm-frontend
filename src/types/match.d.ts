type Lineup = {
  id: string;
  fullName: string;
};

type Availability = "AVAILABLE" | "UNAVAILABLE" | "UNKNOWN" | "NOT_RESPONDED";

type MatchAvailabilityVote = {
  playerId: string;
  matchId: string;
  availability: Availability;
};

type MatchType = "CUP" | "REGULAR";

type Location = {
  id: string;
  matchId: string;
  hallName: string;
  streetAddress: string;
  city: string;
};

export type MatchesDTO = {
  location: Location | null;
  lineup: Lineup[];
  matchAvailabilityVotes: MatchAvailabilityVote[];
  teamSlug: string;
  type: MatchType;
  id: string;
  time: Date;
  enemyName: string;
  isHomeGame: boolean;
}[];

export type SingleMatchDTO = {
  location: Location | null;
  teamSlug: string;
  type: MatchType;
  id: string;
  time: Date;
  enemyName: string;
  isHomeGame: boolean;
  lineup: Lineup[];
  matchAvailabilityVotes: MatchAvailabilityVote[];
};

/** A player who is in the lineup of `otherMatch`, which overlaps with match `matchId`. */
export type OccupiedPlayerDTO = {
  matchId: string;
  playerId: string;
  otherMatch: {
    id: string;
    teamName: string;
    enemyName: string;
    time: string;
  };
};

export type MatchDTO = MatchesDTO[number];
