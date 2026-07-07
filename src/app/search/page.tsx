"use client";

import { useState } from "react";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { formatStat } from "@/lib/utils";
import type { Player, SeasonStat } from "@/types";

interface PlayerWithStats extends Player {
  seasonStats?: SeasonStat[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlayerWithStats[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(q: string) {
    setQuery(q);
    if (q.length >= 2) {
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data);
        setHasSearched(true);
      } catch (error) {
        console.error("Failed to search:", error);
        setResults([]);
        setHasSearched(true);
      }
    } else {
      setResults([]);
      setHasSearched(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <h1 className="font-display text-3xl md:text-4xl font-bold text-center">
        Search Players
      </h1>

      {/* Search Input */}
      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-court-mid" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by player name..."
          autoFocus
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-court-wood border border-court-light text-lg text-court-dark placeholder:text-court-mid focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all shadow-card"
        />
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((player) => {
            const stat = player.seasonStats?.[0];
            return (
              <Link
                key={player.id}
                href={`/players/${player.id}`}
                className="flex items-center gap-4 p-4 rounded-[12px] bg-court-wood shadow-card hover:shadow-card-hover hover:scale-[1.01] transition-all"
              >
                <div className="w-14 h-14 rounded-full bg-court-light flex-shrink-0 overflow-hidden">
                  {player.headshotUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={player.headshotUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-lg">
                    {player.firstName} {player.lastName}
                  </p>
                  <p className="text-sm text-court-mid">
                    {player.team?.city} {player.team?.name || "Free Agent"}{" "}
                    &middot; {player.position || "\u2014"}
                    {!player.isActive && (
                      <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-court-light text-court-mid">
                        Retired
                      </span>
                    )}
                  </p>
                </div>
                {stat && (
                  <div className="hidden sm:flex gap-4 text-right">
                    <div>
                      <p className="font-stat font-bold text-lg text-primary">
                        {formatStat(stat.ptsPerGame)}
                      </p>
                      <p className="text-xs text-court-mid">PPG</p>
                    </div>
                    <div>
                      <p className="font-stat font-bold text-lg">
                        {formatStat(stat.rebPerGame)}
                      </p>
                      <p className="text-xs text-court-mid">RPG</p>
                    </div>
                    <div>
                      <p className="font-stat font-bold text-lg">
                        {formatStat(stat.astPerGame)}
                      </p>
                      <p className="text-xs text-court-mid">APG</p>
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}

      {hasSearched && results.length === 0 && (
        <div className="text-center py-12 text-court-mid">
          <p className="text-lg font-medium">No players found</p>
          <p className="text-sm mt-1">
            Try a different search term
          </p>
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-12 text-court-mid">
          <SearchIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-sm">
            Start typing to search for NBA players
          </p>
        </div>
      )}
    </div>
  );
}
