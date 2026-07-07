import { prisma } from "@/lib/prisma";

export async function getActiveStreaks() {
  return prisma.streak.findMany({
    where: { isActive: true },
    include: {
      player: { include: { team: true } },
    },
    orderBy: { streakCount: "desc" },
    take: 20,
  });
}

export async function getHistoricalStreaks() {
  return prisma.streak.findMany({
    where: { isActive: false, streakCount: { gte: 5 } },
    include: {
      player: { include: { team: true } },
    },
    orderBy: { streakCount: "desc" },
    take: 20,
  });
}

export async function getPlayerStreaks(playerId: string) {
  return prisma.streak.findMany({
    where: { playerId },
    orderBy: { streakCount: "desc" },
  });
}
