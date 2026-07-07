"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BarChart3, Flame, Users, TrendingUp } from "lucide-react";
import { MilestoneCountdown } from "@/components/ui/MilestoneCountdown";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { formatStat } from "@/lib/utils";
import type { LeaderboardEntry, StreakData, MilestoneData } from "@/types";

const quickLinks = [
  {
    href: "/leaderboards/scoring",
    label: "Leaderboards",
    description: "Full sortable stat leaderboards across every category",
    icon: BarChart3,
  },
  {
    href: "/streaks",
    label: "Streaks & Fun Stats",
    description: "Active streaks, milestones, and rare performances",
    icon: Flame,
  },
  {
    href: "/compare",
    label: "Compare Players",
    description: "Side-by-side comparison with radar charts",
    icon: Users,
  },
];

export default function Home() {
  const [ppgLeaders, setPpgLeaders] = useState<LeaderboardEntry[]>([]);
  const [rpgLeaders, setRpgLeaders] = useState<LeaderboardEntry[]>([]);
  const [apgLeaders, setApgLeaders] = useState<LeaderboardEntry[]>([]);
  const [activeStreaks, setActiveStreaks] = useState<StreakData[]>([]);
  const [milestones, setMilestones] = useState<MilestoneData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [ppgRes, rpgRes, apgRes, streaksRes, milestonesRes] = await Promise.all([
          fetch("/api/leaderboards/scoring?toggle=current&sort=ptsPerGame&dir=desc&pageSize=5"),
          fetch("/api/leaderboards/rebounding?toggle=current&sort=rebPerGame&dir=desc&pageSize=5"),
          fetch("/api/leaderboards/assists?toggle=current&sort=astPerGame&dir=desc&pageSize=5"),
          fetch("/api/streaks/active"),
          fetch("/api/milestones/approaching"),
        ]);

        const [ppg, rpg, apg, streaks, mils] = await Promise.all([
          ppgRes.json(),
          rpgRes.json(),
          apgRes.json(),
          streaksRes.json(),
          milestonesRes.json(),
        ]);

        setPpgLeaders(ppg);
        setRpgLeaders(rpg);
        setApgLeaders(apg);
        setActiveStreaks(streaks.slice(0, 3));
        setMilestones(mils);
      } catch (error) {
        console.error("Failed to load home page data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const miniLeaderboards = [
    { title: "PPG Leaders", data: ppgLeaders, statKey: "ptsPerGame" as const, href: "/leaderboards/scoring" },
    { title: "RPG Leaders", data: rpgLeaders, statKey: "rebPerGame" as const, href: "/leaderboards/rebounding" },
    { title: "APG Leaders", data: apgLeaders, statKey: "astPerGame" as const, href: "/leaderboards/assists" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Hero */}
      <section className="text-center space-y-4 py-12">
        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight">
          Court<span className="text-primary">Side</span>
        </h1>
        <p className="text-lg md:text-xl text-court-mid max-w-2xl mx-auto">
          Professional basketball statistics brought to life. Real-time
          leaderboards, player profiles, streak tracking, and deep comparisons.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-court-mid">
          <TrendingUp className="w-4 h-4 text-success" />
          <span>Live updates after every game</span>
        </div>
      </section>

      {/* Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group rounded-[12px] bg-court-wood p-6 shadow-card transition-all duration-200 hover:shadow-card-hover hover:scale-[1.02]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-semibold">
                  {link.label}
                </h2>
              </div>
              <p className="text-sm text-court-mid">{link.description}</p>
            </Link>
          );
        })}
      </section>

      {loading ? (
        <div className="text-center py-12 text-court-mid">
          <p>Loading stats...</p>
        </div>
      ) : (
        <>
          {/* Trending Streaks */}
          {activeStreaks.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <Flame className="w-5 h-5 text-primary" />
                Trending Streaks
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {activeStreaks.map((streak) => (
                  <Link
                    key={streak.id}
                    href={`/players/${streak.playerId}`}
                    className="rounded-[12px] bg-court-wood p-5 shadow-card hover:shadow-card-hover transition-all hover:scale-[1.01]"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-court-light overflow-hidden">
                        {streak.player?.headshotUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={streak.player.headshotUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <p className="text-sm font-medium">
                        {streak.player?.firstName} {streak.player?.lastName}
                      </p>
                    </div>
                    <StreakBadge
                      type={streak.streakType}
                      count={streak.streakCount}
                      isActive
                    />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Quick Leaderboard Preview */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">
              Quick Leaderboard Preview
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {miniLeaderboards.map((board) => (
                <div
                  key={board.title}
                  className="rounded-[12px] bg-court-wood p-6 shadow-card"
                >
                  <h3 className="font-stat text-lg font-semibold mb-4 text-primary">
                    {board.title}
                  </h3>
                  <div className="space-y-3">
                    {board.data.map((entry) => (
                      <Link
                        key={entry.player.id}
                        href={`/players/${entry.player.id}`}
                        className="flex items-center gap-3 hover:bg-court-surface rounded-lg px-2 py-1 -mx-2 transition-colors"
                      >
                        <span className="font-stat text-sm font-bold text-court-mid w-6 text-right">
                          {entry.rank}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-court-light overflow-hidden flex-shrink-0">
                          {entry.player.headshotUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={entry.player.headshotUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <span className="flex-1 text-sm font-medium truncate">
                          {entry.player.lastName}
                        </span>
                        <span className="font-stat font-bold text-primary">
                          {formatStat((entry.seasonStat as unknown as Record<string, number>)[board.statKey] as number)}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    href={board.href}
                    className="mt-4 block text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                  >
                    See full leaderboard &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Milestone Watch */}
          {milestones.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">
                Milestone Watch
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {milestones.map((milestone, i) => (
                  <MilestoneCountdown key={i} data={milestone} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
