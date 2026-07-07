"use client";

import Link from "next/link";
import { cn, formatStat } from "@/lib/utils";
import { ChevronUp, ChevronDown } from "lucide-react";
import type { LeaderboardEntry } from "@/types";

interface Column {
  key: string;
  label: string;
  type: "avg" | "pct" | "int";
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  columns: Column[];
  sortField: string;
  sortDir: "asc" | "desc";
  onSort: (field: string) => void;
  compact?: boolean;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-yellow-400 text-yellow-900 text-xs font-bold">1</span>;
  if (rank === 2) return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-300 text-gray-700 text-xs font-bold">2</span>;
  if (rank === 3) return <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-600 text-amber-100 text-xs font-bold">3</span>;
  return <span className="text-sm font-stat text-court-mid">{rank}</span>;
}

export function LeaderboardTable({
  entries,
  columns,
  sortField,
  sortDir,
  onSort,
  compact = false,
}: LeaderboardTableProps) {
  return (
    <div className="overflow-x-auto rounded-[12px] bg-court-wood shadow-card">
      <table className="w-full">
        <thead>
          <tr className="border-b border-court-light">
            <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid w-12">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-stat font-semibold uppercase tracking-wider text-court-mid min-w-[180px]">
              Player
            </th>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => onSort(col.key)}
                className="px-3 py-3 text-right text-xs font-stat font-semibold uppercase tracking-wider text-court-mid cursor-pointer hover:text-primary transition-colors select-none"
              >
                <div className="inline-flex items-center gap-1">
                  {col.label}
                  {sortField === col.key && (
                    sortDir === "desc"
                      ? <ChevronDown className="w-3 h-3 text-primary" />
                      : <ChevronUp className="w-3 h-3 text-primary" />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr
              key={entry.player.id}
              className="border-b border-court-light/50 transition-all duration-200 hover:bg-court-surface hover:-translate-y-px group"
            >
              <td className="px-4 py-3">
                <RankBadge rank={entry.rank} />
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/players/${entry.player.id}`}
                  className="flex items-center gap-3 group-hover:text-primary transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-court-light flex-shrink-0 overflow-hidden">
                    {entry.player.headshotUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={entry.player.headshotUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className={cn("font-medium", compact ? "text-sm" : "text-sm")}>
                      {entry.player.firstName} {entry.player.lastName}
                    </p>
                    {!compact && (
                      <p className="text-xs text-court-mid">
                        {entry.player.team?.abbreviation || "—"} &middot;{" "}
                        {entry.player.position || "—"}
                      </p>
                    )}
                  </div>
                </Link>
              </td>
              {columns.map((col) => {
                const val = (entry.seasonStat as unknown as Record<string, number>)[col.key] as number | null;
                return (
                  <td
                    key={col.key}
                    className={cn(
                      "px-3 py-3 text-right font-stat font-semibold",
                      sortField === col.key ? "text-primary" : "text-court-dark",
                      compact ? "text-sm" : "text-base"
                    )}
                  >
                    {formatStat(val, col.type)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
