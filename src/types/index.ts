export type StatCategory =
  | "scoring"
  | "rebounding"
  | "assists"
  | "defense"
  | "efficiency"
  | "shooting"
  | "fun";

export type PlayerToggle = "current" | "legacy" | "all";

export type StreakType =
  | "consecutive_20pt"
  | "consecutive_double_double"
  | "consecutive_triple_double"
  | "consecutive_5ast"
  | "consecutive_50fg"
  | "consecutive_3pm";

export interface Team {
  id: string;
  nbaId: number;
  name: string;
  abbreviation: string;
  city: string;
  primaryColor: string | null;
  secondaryColor: string | null;
  logoUrl: string | null;
  conference: string;
  division: string;
}

export interface Player {
  id: string;
  nbaId: number;
  firstName: string;
  lastName: string;
  position: string | null;
  heightInches: number | null;
  weightLbs: number | null;
  birthDate: string | null;
  draftYear: number | null;
  draftRound: number | null;
  draftPick: number | null;
  isActive: boolean;
  headshotUrl: string | null;
  teamId: string | null;
  team: Team | null;
}

export interface SeasonStat {
  id: string;
  playerId: string;
  season: string;
  teamId: string | null;
  team: Team | null;
  gamesPlayed: number;
  gamesStarted: number;
  minutesPerGame: number;
  ptsPerGame: number;
  rebPerGame: number;
  astPerGame: number;
  stlPerGame: number;
  blkPerGame: number;
  fgPct: number | null;
  threePct: number | null;
  ftPct: number | null;
  turnoversPerGame: number;
  plusMinus: number | null;
  per: number | null;
  isPlayoff: boolean;
}

export interface GameLogEntry {
  id: string;
  playerId: string;
  gameId: string;
  gameDate: string;
  opponentTeamId: string | null;
  opponentTeam: Team | null;
  minutes: number;
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fgm: number;
  fga: number;
  tpm: number;
  tpa: number;
  ftm: number;
  fta: number;
  plusMinus: number | null;
}

export interface StreakData {
  id: string;
  playerId: string;
  player?: Player;
  streakType: StreakType;
  streakCount: number;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
}

export interface PlayerProfile extends Player {
  seasonStats: SeasonStat[];
  streaks: StreakData[];
}

export interface LeaderboardEntry {
  rank: number;
  player: Player;
  seasonStat: SeasonStat;
}

export interface ComparisonData {
  players: PlayerProfile[];
}

export interface LiveGame {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  status: "scheduled" | "live" | "final";
  period: string | null;
  clock: string | null;
}

export interface MilestoneData {
  player: {
    id: string;
    firstName: string;
    lastName: string;
    headshotUrl?: string | null;
    team?: { abbreviation: string } | null;
  };
  stat: string;
  currentTotal: number;
  milestone: number;
  remaining: number;
}

export interface LeaderboardFilters {
  toggle: PlayerToggle;
  season?: string;
  team?: string;
  position?: string;
  minMinutes?: number;
  sortField: string;
  sortDir: "asc" | "desc";
  page: number;
}
