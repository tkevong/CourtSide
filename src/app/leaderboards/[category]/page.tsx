"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { STAT_CATEGORIES, CATEGORY_COLUMNS, CURRENT_SEASON } from "@/lib/constants";
import { ToggleControl } from "@/components/ui/ToggleControl";
import { LeaderboardTable } from "@/components/ui/LeaderboardTable";
import { FilterBar } from "@/components/ui/FilterBar";
import type { PlayerToggle, LeaderboardEntry } from "@/types";
import { cn } from "@/lib/utils";

export default function LeaderboardCategoryPage() {
  const params = useParams();
  const category = params.category as string;
  const categoryInfo = STAT_CATEGORIES.find((c) => c.value === category);
  const columns = CATEGORY_COLUMNS[category as keyof typeof CATEGORY_COLUMNS] || CATEGORY_COLUMNS.scoring;

  const [toggle, setToggle] = useState<PlayerToggle>("current");
  const [sortField, setSortField] = useState(columns[0]?.key || "ptsPerGame");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filters, setFilters] = useState({ season: CURRENT_SEASON, team: "", position: "" });
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          toggle,
          sort: sortField,
          dir: sortDir,
        });
        if (filters.season) params.set("season", filters.season);
        if (filters.team) params.set("team", filters.team);
        if (filters.position) params.set("position", filters.position);

        const res = await fetch(`/api/leaderboards/${category}?${params}`);
        const data = await res.json();
        setEntries(data);
      } catch (error) {
        console.error("Failed to load leaderboard:", error);
        setEntries([]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [category, toggle, sortField, sortDir, filters]);

  // Reset sort when category changes
  useEffect(() => {
    const cols = CATEGORY_COLUMNS[category as keyof typeof CATEGORY_COLUMNS];
    if (cols?.[0]) {
      setSortField(cols[0].key);
      setSortDir("desc");
    }
  }, [category]);

  function handleSort(field: string) {
    if (field === sortField) {
      setSortDir(sortDir === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="font-display text-3xl md:text-4xl font-bold">
          {categoryInfo?.label || "Leaderboards"}
        </h1>
        <ToggleControl value={toggle} onChange={setToggle} />
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-1 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {STAT_CATEGORIES.map((cat) => (
          <Link
            key={cat.value}
            href={`/leaderboards/${cat.value}`}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
              category === cat.value
                ? "bg-primary text-white"
                : "bg-court-wood text-court-mid hover:text-court-dark"
            )}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {/* Filters */}
      <FilterBar filters={filters} onChange={setFilters} />

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-court-mid">Loading...</div>
      ) : (
        <LeaderboardTable
          entries={entries}
          columns={columns}
          sortField={sortField}
          sortDir={sortDir}
          onSort={handleSort}
        />
      )}

      {/* Last Updated */}
      <p className="text-xs text-court-mid text-right">
        Data sourced from NBA API
      </p>
    </div>
  );
}
