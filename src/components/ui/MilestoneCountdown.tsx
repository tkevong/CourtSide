"use client";

import { cn } from "@/lib/utils";
import { Target } from "lucide-react";
import type { MilestoneData } from "@/types";

interface MilestoneCountdownProps {
  data: MilestoneData;
  className?: string;
}

export function MilestoneCountdown({ data, className }: MilestoneCountdownProps) {
  const progress = (data.currentTotal / data.milestone) * 100;

  return (
    <div
      className={cn(
        "rounded-[12px] bg-court-wood p-4 shadow-card min-w-[260px]",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <Target className="w-4 h-4 text-warning" />
        <span className="text-xs font-medium uppercase tracking-wider text-court-mid">
          Milestone Watch
        </span>
      </div>
      <p className="font-stat text-sm font-semibold text-court-dark mb-1">
        {data.player.firstName} {data.player.lastName}
      </p>
      <p className="text-xs text-court-mid mb-3">
        <span className="font-stat font-bold text-primary text-lg">
          {data.remaining.toLocaleString()}
        </span>{" "}
        {data.stat.toLowerCase()} away from{" "}
        <span className="font-bold">
          {data.milestone.toLocaleString()} career {data.stat.toLowerCase()}
        </span>
      </p>
      <div className="w-full h-2 rounded-full bg-court-light overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-warning transition-all duration-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <p className="text-right text-xs text-court-mid mt-1">
        {data.currentTotal.toLocaleString()} / {data.milestone.toLocaleString()}
      </p>
    </div>
  );
}
