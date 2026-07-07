"use client";

import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";
import { STREAK_TYPE_LABELS } from "@/lib/constants";

interface StreakBadgeProps {
  type: string;
  count: number;
  isActive: boolean;
  playerName?: string;
  className?: string;
}

export function StreakBadge({
  type,
  count,
  isActive,
  playerName,
  className,
}: StreakBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium",
        isActive
          ? "bg-primary text-white animate-streak-pulse"
          : "bg-court-light text-court-dark",
        className
      )}
    >
      <Flame className={cn("w-4 h-4", isActive && "text-warning")} />
      <span className="font-stat font-bold">{count}</span>
      <span>{STREAK_TYPE_LABELS[type] || type}</span>
      {playerName && (
        <span className="text-xs opacity-75">— {playerName}</span>
      )}
    </div>
  );
}
