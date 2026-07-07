"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { RadarChart } from "@/components/ui/RadarChart";
import { cn, formatStat } from "@/lib/utils";
import { Search, X, UserPlus } from "lucide-react";
import type { PlayerProfile, Player } from "@/types";

const RADAR_STATS = [
  { key: "ptsPerGame", label: "Scoring", max: 40 },
  { key: "rebPerGame", label: "Rebounding", max: 15 },
  { key: "astPerGame", label: "Assists", max: 12 },
  { key: "stlPerGame", label: "Steals", max: 3 },
  { key: "blkPerGame", label: "Blocks", max: 3 },
  { key: "fgPct", label: "FG%", max: 0.65 },
];

const COMPARE_STATS = [
  { key: "ptsPerGame", label: "PPG", type: "avg" as const },
  { key: "rebPerGame", label: "RPG", type: "avg" as const },
  { key: "astPerGame", label: "APG", type: "avg" as const },
  { key: "stlPerGame", label: "SPG", type: "avg" as const },
  { key: "blkPerGame", label: "BPG", type: "avg" as const },
  { key: "fgPct", label: "FG%", type: "pct" as const },
  { key: "threePct", label: "3P%", type: "pct" as const },
  { key: "ftPct", label: "FT%", type: "pct" as const },
  { key: "per", label: "PER", type: "avg" as const },
  { key: "minutesPerGame", label: "MPG", type: "avg" as const },
];

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8"><p className="text-court-mid">Loading...</p></div>}>
      <ComparePageInner />
    </Suspense>
  );
}

function ComparePageInner() {
  const searchParams = useSearchParams();
  const initialIds = searchParams.get("ids")?.split(",").filter(Boolean) || [];

  const [selectedPlayers, setSelectedPlayers] = useState<PlayerProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Player[]>([]);

  const loadInitialPlayers = useCallback(async () => {
    if (initialIds.length === 0) return;
    try {
      const profiles = await Promise.all(
        initialIds.map(async (id) => {
          const res = await fetch(`/api/players/${id}`);
          if (!res.ok) return null;
          return res.json();
        })
      );
      setSelectedPlayers(profiles.filter(Boolean) as PlayerProfile[]);
    } catch (error) {
      console.error("Failed to load initial players:", error);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadInitialPlayers();
  }, [loadInitialPlayers]);

  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(searchQuery)}`);
        const results = await res.json();
        setSearchResults(
          results
            .filter((p: Player) => !selectedPlayers.find((sp) => sp.id === p.id))
            .slice(0, 6)
        );
      } catch (error) {
        console.error("Failed to search players:", error);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedPlayers]);

  async function addPlayer(player: Player) {
    if (selectedPlayers.length >= 4) return;
    try {
      const res = await fetch(`/api/players/${player.id}`);
      if (res.ok) {
        const profile = await res.json();
        setSelectedPlayers([...selectedPlayers, profile as PlayerProfile]);
        setSearchQuery("");
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Failed to add player:", error);
    }
  }

  function removePlayer(id: string) {
    setSelectedPlayers(selectedPlayers.filter((p) => p.id !== id));
  }

  // Use the latest season stat for each player
  const getLatestStat = (player: PlayerProfile) => {
    const regularStats = player.seasonStats?.filter((s) => !s.isPlayoff);
    return regularStats?.[0] || null;
  };

  const radarData = selectedPlayers.map((p) => {
    const stat = getLatestStat(p);
    return {
      name: `${p.firstName} ${p.lastName}`,
      stats: (stat as unknown as Record<string, number>) || {},
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <h1 className="font-display text-3xl md:text-4xl font-bold">
        Compare Players
      </h1>

      {/* Player Selection */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          {selectedPlayers.map((player) => (
            <div
              key={player.id}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-court-wood border border-court-light"
            >
              <div className="w-6 h-6 rounded-full bg-court-light overflow-hidden">
                {player.headshotUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={player.headshotUrl} alt="" className="w-full h-full object-cover" />
                )}
              </div>
              <span className="text-sm font-medium">
                {player.firstName} {player.lastName}
              </span>
              <button
                onClick={() => removePlayer(player.id)}
                className="text-court-mid hover:text-danger transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          {selectedPlayers.length < 4 && (
            <div className="relative">
              <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-court-wood border border-dashed border-court-mid">
                <UserPlus className="w-4 h-4 text-court-mid" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Add player..."
                  className="bg-transparent text-sm outline-none w-32 placeholder:text-court-mid"
                />
              </div>

              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 mt-2 w-64 rounded-xl bg-court-wood border border-court-light shadow-xl overflow-hidden z-50">
                  {searchResults.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => addPlayer(player)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-court-surface transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full bg-court-light overflow-hidden">
                        {player.headshotUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={player.headshotUrl} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {player.firstName} {player.lastName}
                        </p>
                        <p className="text-xs text-court-mid">
                          {player.team?.abbreviation || "\u2014"} &middot; {player.position}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedPlayers.length >= 2 && (
        <>
          {/* Radar Chart */}
          <section className="rounded-[12px] bg-court-wood p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold mb-4">
              Statistical Comparison
            </h2>
            <RadarChart players={radarData} statKeys={RADAR_STATS} />
          </section>

          {/* Side-by-side Table */}
          <section className="overflow-x-auto rounded-[12px] bg-court-wood shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-court-light">
                  <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid">
                    Stat
                  </th>
                  {selectedPlayers.map((p) => (
                    <th
                      key={p.id}
                      className="px-4 py-3 text-right text-xs font-stat font-semibold uppercase tracking-wider text-court-mid"
                    >
                      {p.firstName} {p.lastName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_STATS.map((stat) => {
                  const values = selectedPlayers.map((p) => {
                    const latestStat = getLatestStat(p);
                    return (latestStat as unknown as Record<string, number>)?.[stat.key] ?? 0;
                  });
                  const bestIdx = stat.type === "avg" || stat.type === "pct"
                    ? values.indexOf(Math.max(...values))
                    : values.indexOf(Math.min(...values));

                  return (
                    <tr
                      key={stat.key}
                      className="border-b border-court-light/50 hover:bg-court-surface transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-court-mid">
                        {stat.label}
                      </td>
                      {selectedPlayers.map((p, i) => {
                        const latestStat = getLatestStat(p);
                        const val = (latestStat as unknown as Record<string, number>)?.[stat.key];
                        return (
                          <td
                            key={p.id}
                            className={cn(
                              "px-4 py-3 text-right font-stat font-semibold",
                              i === bestIdx ? "text-primary" : "text-court-dark"
                            )}
                          >
                            {formatStat(val, stat.type)}
                            {i === bestIdx && (
                              <span className="ml-1 text-xs">&#9650;</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </>
      )}

      {selectedPlayers.length < 2 && (
        <div className="text-center py-16 text-court-mid">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Select at least 2 players to compare</p>
          <p className="text-sm mt-1">
            Use the search above to add players (up to 4)
          </p>
        </div>
      )}
    </div>
  );
}
