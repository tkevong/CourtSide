import { prisma } from "@/lib/prisma";

interface MilestoneResult {
  player: {
    id: string;
    firstName: string;
    lastName: string;
    headshotUrl: string | null;
    team: { abbreviation: string } | null;
  };
  stat: string;
  currentTotal: number;
  milestone: number;
  remaining: number;
}

const MILESTONES = {
  points: [10000, 15000, 20000, 25000, 30000, 35000, 40000],
  assists: [3000, 5000, 7000, 10000],
  rebounds: [5000, 7000, 10000, 12000],
};

export async function getApproachingMilestones(): Promise<MilestoneResult[]> {
  // Get career totals for active players
  const results: MilestoneResult[] = [];

  const careerStats = await prisma.$queryRaw<
    { player_id: string; total_pts: number; total_ast: number; total_reb: number }[]
  >`
    SELECT
      ss.player_id,
      SUM(ss.pts_per_game * ss.games_played) as total_pts,
      SUM(ss.ast_per_game * ss.games_played) as total_ast,
      SUM(ss.reb_per_game * ss.games_played) as total_reb
    FROM season_stats ss
    JOIN players p ON ss.player_id = p.id
    WHERE p.is_active = true AND ss.is_playoff = false
    GROUP BY ss.player_id
    HAVING SUM(ss.pts_per_game * ss.games_played) > 5000
    ORDER BY total_pts DESC
  `;

  for (const stat of careerStats) {
    const player = await prisma.player.findUnique({
      where: { id: stat.player_id },
      include: { team: true },
    });
    if (!player) continue;

    const playerInfo = {
      id: player.id,
      firstName: player.firstName,
      lastName: player.lastName,
      headshotUrl: player.headshotUrl,
      team: player.team ? { abbreviation: player.team.abbreviation } : null,
    };

    // Check points milestones
    const pts = Math.round(Number(stat.total_pts));
    for (const m of MILESTONES.points) {
      if (pts < m && pts > m * 0.9) {
        results.push({
          player: playerInfo,
          stat: "Points",
          currentTotal: pts,
          milestone: m,
          remaining: m - pts,
        });
        break;
      }
    }
  }

  return results.slice(0, 8);
}
