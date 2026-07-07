"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";

interface SearchBarProps {
  expanded?: boolean;
  className?: string;
}

export function SearchBar({ expanded = true, className }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Player[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(query)}`);
        const found = await res.json();
        const players = (found as Player[]).slice(0, 8);
        setResults(players);
        setIsOpen(players.length > 0);
        setSelectedIndex(-1);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      navigateToPlayer(results[selectedIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  function navigateToPlayer(player: Player) {
    setQuery("");
    setIsOpen(false);
    router.push(`/players/${player.id}`);
  }

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-court-mid" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          placeholder="Search players..."
          className={cn(
            "w-full pl-10 pr-8 py-2.5 rounded-full bg-court-wood border border-court-light",
            "text-sm text-court-dark placeholder:text-court-mid",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
            "transition-all",
            !expanded && "w-10 pl-10 pr-0 cursor-pointer focus:w-64"
          )}
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-court-mid hover:text-court-dark"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-court-wood border border-court-light shadow-xl overflow-hidden z-50">
          {results.map((player, i) => (
            <button
              key={player.id}
              onClick={() => navigateToPlayer(player)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                i === selectedIndex
                  ? "bg-primary/10"
                  : "hover:bg-court-surface"
              )}
            >
              <div className="w-8 h-8 rounded-full bg-court-light flex items-center justify-center text-xs font-bold text-court-mid overflow-hidden">
                {player.headshotUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={player.headshotUrl}
                    alt={`${player.firstName} ${player.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  `${player.firstName[0]}${player.lastName[0]}`
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-court-dark truncate">
                  {player.firstName} {player.lastName}
                </p>
                <p className="text-xs text-court-mid">
                  {player.team?.abbreviation || "\u2014"} &middot;{" "}
                  {player.position || "\u2014"}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
