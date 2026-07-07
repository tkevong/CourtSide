"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { POSITIONS, CURRENT_SEASON } from "@/lib/constants";
import type { Team } from "@/types";

interface Filters {
  season: string;
  team: string;
  position: string;
}

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  className?: string;
}

export function FilterBar({ filters, onChange, className }: FilterBarProps) {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    async function loadTeams() {
      try {
        const res = await fetch("/api/teams");
        const data = await res.json();
        setTeams(data);
      } catch (error) {
        console.error("Failed to load teams:", error);
      }
    }
    loadTeams();
  }, []);

  const activeCount = [filters.season !== CURRENT_SEASON && filters.season, filters.team, filters.position].filter(Boolean).length;

  function clearAll() {
    onChange({ season: CURRENT_SEASON, team: "", position: "" });
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 py-3 px-4 rounded-[12px] bg-court-wood/50",
        className
      )}
    >
      <select
        value={filters.season}
        onChange={(e) => onChange({ ...filters, season: e.target.value })}
        className="px-3 py-1.5 rounded-lg bg-court-surface border border-court-light text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        {Array.from({ length: 8 }, (_, i) => {
          const y = 2025 - i;
          const s = `${y}-${String(y + 1).slice(2)}`;
          return (
            <option key={s} value={s}>
              {s}
            </option>
          );
        })}
      </select>

      <select
        value={filters.team}
        onChange={(e) => onChange({ ...filters, team: e.target.value })}
        className="px-3 py-1.5 rounded-lg bg-court-surface border border-court-light text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">All Teams</option>
        {teams.map((t) => (
          <option key={t.id} value={t.abbreviation}>
            {t.city} {t.name}
          </option>
        ))}
      </select>

      <select
        value={filters.position}
        onChange={(e) => onChange({ ...filters, position: e.target.value })}
        className="px-3 py-1.5 rounded-lg bg-court-surface border border-court-light text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
      >
        <option value="">All Positions</option>
        {POSITIONS.map((pos) => (
          <option key={pos} value={pos}>
            {pos}
          </option>
        ))}
      </select>

      {activeCount > 0 && (
        <button
          onClick={clearAll}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-danger hover:bg-danger/10 transition-colors"
        >
          <X className="w-3 h-3" />
          Clear filters
        </button>
      )}
    </div>
  );
}
