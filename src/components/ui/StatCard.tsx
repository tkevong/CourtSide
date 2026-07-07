"use client";

import { cn, formatStat } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | null | undefined;
  type?: "avg" | "pct" | "int";
  trend?: "up" | "down" | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function StatCard({
  label,
  value,
  type = "avg",
  trend,
  size = "md",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[12px] bg-court-wood p-4 shadow-card transition-all duration-200 hover:shadow-card-hover hover:scale-[1.02]",
        className
      )}
    >
      <p className="font-body text-xs font-medium uppercase tracking-wider text-court-mid mb-1">
        {label}
      </p>
      <div className="flex items-end gap-2">
        <span
          className={cn(
            "font-stat font-bold text-court-dark animate-count-up",
            size === "sm" && "text-xl",
            size === "md" && "text-3xl",
            size === "lg" && "text-4xl"
          )}
        >
          {formatStat(value, type)}
        </span>
        {trend && (
          <span
            className={cn(
              "mb-1",
              trend === "up" ? "text-success" : "text-danger"
            )}
          >
            {trend === "up" ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
          </span>
        )}
      </div>
    </div>
  );
}
