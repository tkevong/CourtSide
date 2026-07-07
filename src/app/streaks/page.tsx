"use client";

import { useState, useEffect } from "react";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { MilestoneCountdown } from "@/components/ui/MilestoneCountdown";
import { STREAK_TYPE_LABELS } from "@/lib/constants";
import Link from "next/link";
import type { StreakData, MilestoneData } from "@/types";

export default function StreaksPage() {
  const [activeStreaks, setActiveStreaks] = useState<StreakData[]>([]);
  const [historicalStreaks, setHistoricalStreaks] = useState<StreakData[]>([]);
  const [milestones, setMilestones] = useState<MilestoneData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [activeRes, historicalRes, milestonesRes] = await Promise.all([
          fetch("/api/streaks/active"),
          fetch("/api/streaks/historical"),
          fetch("/api/milestones/approaching"),
        ]);

        const [active, historical, mils] = await Promise.all([
          activeRes.json(),
          historicalRes.json(),
          milestonesRes.json(),
        ]);

        setActiveStreaks(active);
        setHistoricalStreaks(historical);
        setMilestones(mils);
      } catch (error) {
        console.error("Failed to load streaks:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-court-mid text-center">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <h1 className="font-display text-3xl md:text-4xl font-bold">
        Streaks & Fun Stats
      </h1>

      {/* Active Streaks */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          Active Streaks
        </h2>
        {activeStreaks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeStreaks.map((streak) => (
              <Link
                key={streak.id}
                href={`/players/${streak.playerId}`}
                className="block rounded-[12px] bg-court-wood p-5 shadow-card hover:shadow-card-hover transition-all hover:scale-[1.01]"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-court-light overflow-hidden flex-shrink-0">
                    {streak.player?.headshotUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={streak.player.headshotUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {streak.player?.firstName} {streak.player?.lastName}
                    </p>
                    <p className="text-xs text-court-mid">
                      {streak.player?.team?.abbreviation || "\u2014"}
                    </p>
                  </div>
                </div>
                <StreakBadge
                  type={streak.streakType}
                  count={streak.streakCount}
                  isActive={streak.isActive}
                />
                <p className="text-xs text-court-mid mt-2">
                  Since {typeof streak.startDate === "string" ? streak.startDate.split("T")[0] : streak.startDate}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-court-mid">No active streaks found.</p>
        )}
      </section>

      {/* Historical Streaks */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">
          All-Time Streak Records
        </h2>
        {historicalStreaks.length > 0 ? (
          <div className="overflow-x-auto rounded-[12px] bg-court-wood shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-court-light">
                  <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Rank
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Player
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Streak Type
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Count
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Date Range
                  </th>
                </tr>
              </thead>
              <tbody>
                {historicalStreaks
                  .sort((a, b) => b.streakCount - a.streakCount)
                  .map((streak, i) => {
                    const startDate = typeof streak.startDate === "string" ? streak.startDate.split("T")[0] : streak.startDate;
                    const endDate = streak.endDate
                      ? (typeof streak.endDate === "string" ? streak.endDate.split("T")[0] : streak.endDate)
                      : "present";
                    return (
                      <tr
                        key={streak.id}
                        className="border-b border-court-light/50 hover:bg-court-surface transition-colors"
                      >
                        <td className="px-4 py-3 font-stat font-bold text-court-mid">
                          {i + 1}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/players/${streak.playerId}`}
                            className="font-medium hover:text-primary transition-colors"
                          >
                            {streak.player?.firstName} {streak.player?.lastName}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-court-mid">
                          {STREAK_TYPE_LABELS[streak.streakType] || streak.streakType}
                        </td>
                        <td className="px-4 py-3 text-right font-stat font-bold text-primary text-lg">
                          {streak.streakCount}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-court-mid">
                          {startDate} — {endDate}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-court-mid">No historical streaks found.</p>
        )}
      </section>

      {/* Milestones */}
      {milestones.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold">
            Milestone Watch
          </h2>
          <div className="flex overflow-x-auto gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((milestone, i) => (
              <MilestoneCountdown key={i} data={milestone} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
