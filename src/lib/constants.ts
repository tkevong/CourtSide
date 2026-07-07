import type { StatCategory } from "@/types";

export const STAT_CATEGORIES: { value: StatCategory; label: string }[] = [
  { value: "scoring", label: "Scoring" },
  { value: "rebounding", label: "Rebounding" },
  { value: "assists", label: "Assists & Playmaking" },
  { value: "defense", label: "Defense" },
  { value: "efficiency", label: "Efficiency" },
  { value: "shooting", label: "Shooting Splits" },
  { value: "fun", label: "Fun Stats" },
];

export const POSITIONS = ["PG", "SG", "SF", "PF", "C"] as const;

export const CURRENT_SEASON = "2025-26";

export const CATEGORY_COLUMNS: Record<StatCategory, { key: string; label: string; type: "avg" | "pct" | "int" }[]> = {
  scoring: [
    { key: "ptsPerGame", label: "PPG", type: "avg" },
    { key: "fgPct", label: "FG%", type: "pct" },
    { key: "threePct", label: "3P%", type: "pct" },
    { key: "ftPct", label: "FT%", type: "pct" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  rebounding: [
    { key: "rebPerGame", label: "RPG", type: "avg" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  assists: [
    { key: "astPerGame", label: "APG", type: "avg" },
    { key: "turnoversPerGame", label: "TOV", type: "avg" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  defense: [
    { key: "stlPerGame", label: "SPG", type: "avg" },
    { key: "blkPerGame", label: "BPG", type: "avg" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  efficiency: [
    { key: "per", label: "PER", type: "avg" },
    { key: "plusMinus", label: "+/-", type: "avg" },
    { key: "ptsPerGame", label: "PPG", type: "avg" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  shooting: [
    { key: "fgPct", label: "FG%", type: "pct" },
    { key: "threePct", label: "3P%", type: "pct" },
    { key: "ftPct", label: "FT%", type: "pct" },
    { key: "gamesPlayed", label: "GP", type: "int" },
    { key: "minutesPerGame", label: "MPG", type: "avg" },
  ],
  fun: [
    { key: "ptsPerGame", label: "PPG", type: "avg" },
    { key: "rebPerGame", label: "RPG", type: "avg" },
    { key: "astPerGame", label: "APG", type: "avg" },
    { key: "stlPerGame", label: "SPG", type: "avg" },
    { key: "blkPerGame", label: "BPG", type: "avg" },
  ],
};

export const STREAK_TYPE_LABELS: Record<string, string> = {
  consecutive_20pt: "20+ Point Games",
  consecutive_double_double: "Double-Doubles",
  consecutive_triple_double: "Triple-Doubles",
  consecutive_5ast: "5+ Assist Games",
  consecutive_50fg: "50%+ FG Games",
  consecutive_3pm: "3-Pointer Made Games",
};
