import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatStat(value: number | null | undefined, type: "pct" | "avg" | "int" = "avg"): string {
  if (value == null) return "—";
  if (type === "pct") return `${(value * 100).toFixed(1)}%`;
  if (type === "int") return Math.round(value).toString();
  return value.toFixed(1);
}

export function formatOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function getEraLabel(season: string): string {
  const year = parseInt(season.slice(0, 4));
  const decade = Math.floor(year / 10) * 10;
  return `${decade}s`;
}

export function buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  return searchParams.toString();
}
