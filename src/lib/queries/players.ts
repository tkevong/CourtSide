import { prisma } from "@/lib/prisma";

export async function getPlayerProfile(id: string) {
  const player = await prisma.player.findUnique({
    where: { id },
    include: {
      team: true,
      seasonStats: {
        include: { team: true },
        orderBy: { season: "desc" },
      },
      streaks: {
        orderBy: { streakCount: "desc" },
      },
    },
  });

  return player;
}

export async function getPlayerGameLog(
  playerId: string,
  page = 1,
  pageSize = 20
) {
  return prisma.gameLog.findMany({
    where: { playerId },
    include: { opponentTeam: true },
    orderBy: { gameDate: "desc" },
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
}

export async function searchPlayers(query: string, limit = 8) {
  if (query.length < 2) return [];

  const players = await prisma.player.findMany({
    where: {
      OR: [
        {
          firstName: { contains: query, mode: "insensitive" },
        },
        {
          lastName: { contains: query, mode: "insensitive" },
        },
      ],
    },
    include: {
      team: true,
      seasonStats: {
        where: { isPlayoff: false },
        orderBy: { season: "desc" },
        take: 1,
      },
    },
    take: limit,
    orderBy: { lastName: "asc" },
  });

  return players;
}
