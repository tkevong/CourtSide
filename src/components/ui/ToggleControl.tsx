"use client";

import { cn } from "@/lib/utils";
import type { PlayerToggle } from "@/types";

const options: { value: PlayerToggle; label: string }[] = [
  { value: "current", label: "Current" },
  { value: "legacy", label: "Legacy" },
  { value: "all", label: "All" },
];

interface ToggleControlProps {
  value: PlayerToggle;
  onChange: (value: PlayerToggle) => void;
}

export function ToggleControl({ value, onChange }: ToggleControlProps) {
  return (
    <div className="inline-flex rounded-lg bg-court-light/50 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-300",
            value === option.value
              ? "bg-primary text-white shadow-sm"
              : "text-court-mid hover:text-court-dark"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
