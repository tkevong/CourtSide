import { prisma } from "@/lib/prisma";

export async function getTeams() {
  return prisma.team.findMany({
    orderBy: { city: "asc" },
  });
}
