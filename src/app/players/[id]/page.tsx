"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { StatCard } from "@/components/ui/StatCard";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { cn, formatStat } from "@/lib/utils";
import { Users, Calendar, Ruler, Weight, MapPin } from "lucide-react";
import type { PlayerProfile, GameLogEntry } from "@/types";

export default function PlayerProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [gameLogs, setGameLogs] = useState<GameLogEntry[]>([]);
  const [activeTab, setActiveTab] = useState<"regular" | "playoffs" | "gamelog">("regular");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [profileRes, gameLogRes] = await Promise.all([
          fetch(`/api/players/${id}`),
          fetch(`/api/players/${id}/gamelog`),
        ]);

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        }

        if (gameLogRes.ok) {
          const logData = await gameLogRes.json();
          setGameLogs(logData);
        }
      } catch (error) {
        console.error("Failed to load player:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 text-center">
        <p className="text-court-mid">Loading player...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 text-center">
        <p className="text-court-mid">Player not found.</p>
      </div>
    );
  }

  const currentStat = profile.seasonStats[0];
  const heightFt = profile.heightInches ? Math.floor(profile.heightInches / 12) : null;
  const heightIn = profile.heightInches ? profile.heightInches % 12 : null;

  return (
    <div className="space-y-0">
      {/* Banner */}
      <div
        className="relative bg-gradient-to-r from-court-dark to-court-dark/80 text-white overflow-hidden"
        style={{
          borderTop: `4px solid ${profile.team?.primaryColor || "#E8611A"}`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center gap-6">
          {/* Player Photo */}
          <div className="w-28 h-28 rounded-full border-3 border-primary overflow-hidden bg-court-mid flex-shrink-0">
            {profile.headshotUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.headshotUrl}
                alt={`${profile.firstName} ${profile.lastName}`}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="text-center sm:text-left">
            <h1 className="font-display text-3xl md:text-4xl font-bold">
              {profile.firstName} {profile.lastName}
            </h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-2 text-sm text-white/70">
              {profile.team && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {profile.team.city} {profile.team.name}
                </span>
              )}
              {profile.position && <span>&middot; {profile.position}</span>}
              {heightFt && <span className="flex items-center gap-1"><Ruler className="w-3.5 h-3.5" />{heightFt}&apos;{heightIn}&quot;</span>}
              {profile.weightLbs && <span className="flex items-center gap-1"><Weight className="w-3.5 h-3.5" />{profile.weightLbs} lbs</span>}
              {profile.draftYear && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {profile.draftYear} Draft (Rd {profile.draftRound}, Pick {profile.draftPick})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span
                className={cn(
                  "px-2 py-0.5 rounded text-xs font-medium",
                  profile.isActive
                    ? "bg-success/20 text-success"
                    : "bg-court-mid/20 text-court-mid"
                )}
              >
                {profile.isActive ? "Active" : "Retired"}
              </span>
            </div>
          </div>

          <div className="sm:ml-auto">
            <Link
              href={`/compare?ids=${profile.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-colors"
            >
              <Users className="w-4 h-4" />
              Compare
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {currentStat && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            <StatCard label="PPG" value={currentStat.ptsPerGame} />
            <StatCard label="RPG" value={currentStat.rebPerGame} />
            <StatCard label="APG" value={currentStat.astPerGame} />
            <StatCard label="SPG" value={currentStat.stlPerGame} />
            <StatCard label="BPG" value={currentStat.blkPerGame} />
            <StatCard label="FG%" value={currentStat.fgPct} type="pct" />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Active Streaks */}
        {profile.streaks.filter((s) => s.isActive).length > 0 && (
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold">Active Streaks</h2>
            <div className="flex flex-wrap gap-2">
              {profile.streaks
                .filter((s) => s.isActive)
                .map((streak) => (
                  <StreakBadge
                    key={streak.id}
                    type={streak.streakType}
                    count={streak.streakCount}
                    isActive={streak.isActive}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-court-light">
          {(["regular", "playoffs", "gamelog"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-court-mid hover:text-court-dark"
              )}
            >
              {tab === "regular"
                ? "Regular Season"
                : tab === "playoffs"
                ? "Playoffs"
                : "Game Log"}
            </button>
          ))}
        </div>

        {/* Season-by-Season Table */}
        {(activeTab === "regular" || activeTab === "playoffs") && (
          <div className="overflow-x-auto rounded-[12px] bg-court-wood shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-court-light">
                  {["Season", "Team", "GP", "MPG", "PPG", "RPG", "APG", "SPG", "BPG", "FG%", "3P%", "FT%"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-3 py-3 text-xs font-stat font-semibold uppercase tracking-wider text-court-mid text-right first:text-left"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {profile.seasonStats
                  .filter((s) =>
                    activeTab === "playoffs" ? s.isPlayoff : !s.isPlayoff
                  )
                  .map((stat) => (
                    <tr
                      key={stat.id}
                      className="border-b border-court-light/50 hover:bg-court-surface transition-colors"
                    >
                      <td className="px-3 py-2.5 font-medium text-left">
                        {stat.season}
                      </td>
                      <td className="px-3 py-2.5 text-right text-court-mid">
                        {stat.team?.abbreviation || profile.team?.abbreviation || "\u2014"}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {stat.gamesPlayed}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.minutesPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat font-semibold text-primary">
                        {formatStat(stat.ptsPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.rebPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.astPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.stlPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.blkPerGame)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.fgPct, "pct")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.threePct, "pct")}
                      </td>
                      <td className="px-3 py-2.5 text-right font-stat">
                        {formatStat(stat.ftPct, "pct")}
                      </td>
                    </tr>
                  ))}
                {profile.seasonStats.filter((s) =>
                  activeTab === "playoffs" ? s.isPlayoff : !s.isPlayoff
                ).length === 0 && (
                  <tr>
                    <td colSpan={12} className="px-3 py-8 text-center text-court-mid">
                      No {activeTab === "playoffs" ? "playoff" : ""} data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Game Log Table */}
        {activeTab === "gamelog" && (
          <div className="overflow-x-auto rounded-[12px] bg-court-wood shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-court-light">
                  {["Date", "OPP", "MIN", "PTS", "REB", "AST", "STL", "BLK", "FG", "3PT", "FT", "+/-"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-3 py-3 text-xs font-stat font-semibold uppercase tracking-wider text-court-mid text-right first:text-left"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {gameLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-court-light/50 hover:bg-court-surface transition-colors"
                  >
                    <td className="px-3 py-2.5 text-left">
                      {typeof log.gameDate === "string" ? log.gameDate.split("T")[0] : log.gameDate}
                    </td>
                    <td className="px-3 py-2.5 text-right text-court-mid">
                      {log.opponentTeam?.abbreviation || "\u2014"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-stat">{log.minutes}</td>
                    <td className="px-3 py-2.5 text-right font-stat font-semibold text-primary">{log.pts}</td>
                    <td className="px-3 py-2.5 text-right font-stat">{log.reb}</td>
                    <td className="px-3 py-2.5 text-right font-stat">{log.ast}</td>
                    <td className="px-3 py-2.5 text-right font-stat">{log.stl}</td>
                    <td className="px-3 py-2.5 text-right font-stat">{log.blk}</td>
                    <td className="px-3 py-2.5 text-right font-stat">
                      {log.fgm}/{log.fga}
                    </td>
                    <td className="px-3 py-2.5 text-right font-stat">
                      {log.tpm}/{log.tpa}
                    </td>
                    <td className="px-3 py-2.5 text-right font-stat">
                      {log.ftm}/{log.fta}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2.5 text-right font-stat font-semibold",
                        (log.plusMinus ?? 0) > 0
                          ? "text-success"
                          : (log.plusMinus ?? 0) < 0
                          ? "text-danger"
                          : "text-court-mid"
                      )}
                    >
                      {(log.plusMinus ?? 0) > 0 ? "+" : ""}
                      {log.plusMinus}
                    </td>
                  </tr>
                ))}
                {gameLogs.length === 0 && (
                  <tr>
                    <td colSpan={12} className="px-3 py-8 text-center text-court-mid">
                      No game log data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
