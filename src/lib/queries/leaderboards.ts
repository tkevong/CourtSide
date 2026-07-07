import { prisma } from "@/lib/prisma";
import type { PlayerToggle } from "@/types";

// Valid Prisma model field names for orderBy
const VALID_SORT_FIELDS = new Set([
  "ptsPerGame",
  "rebPerGame",
  "astPerGame",
  "stlPerGame",
  "blkPerGame",
  "fgPct",
  "threePct",
  "ftPct",
  "per",
  "plusMinus",
  "minutesPerGame",
  "gamesPlayed",
  "turnoversPerGame",
]);

export async function getLeaderboard(params: {
  category: string;
  toggle: PlayerToggle;
  season?: string;
  team?: string;
  position?: string;
  sortField?: string;
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}) {
  const {
    toggle = "current",
    season,
    team,
    position,
    sortField = "ptsPerGame",
    sortDir = "desc",
    page = 1,
    pageSize = 50,
  } = params;

  const safeSortField = VALID_SORT_FIELDS.has(sortField) ? sortField : "ptsPerGame";

  // Build where clause
  const where: Record<string, unknown> = {
    isPlayoff: false,
    gamesPlayed: { gte: 5 },
  };

  if (season) {
    where.season = season;
  }

  if (toggle === "current") {
    where.player = { ...((where.player as object) || {}), isActive: true };
  } else if (toggle === "legacy") {
    where.player = { ...((where.player as object) || {}), isActive: false };
  }

  if (team) {
    where.team = { abbreviation: team };
  }

  if (position) {
    where.player = { ...((where.player as object) || {}), position: { contains: position } };
  }

  const stats = await prisma.seasonStat.findMany({
    where: where as never,
    include: {
      player: {
        include: { team: true },
      },
      team: true,
    },
    orderBy: { [safeSortField]: sortDir } as never,
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  return stats.map((stat, index) => ({
    rank: (page - 1) * pageSize + index + 1,
    player: stat.player,
    seasonStat: stat,
  }));
}
