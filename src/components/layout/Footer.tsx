import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-court-dark text-white/70 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-bold text-white">
              Court<span className="text-primary">Side</span>
            </span>
            <span className="text-sm">| NBA Statistics Tracker</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link
              href="/leaderboards/scoring"
              className="hover:text-white transition-colors"
            >
              Leaderboards
            </Link>
            <Link
              href="/streaks"
              className="hover:text-white transition-colors"
            >
              Streaks
            </Link>
            <Link
              href="/compare"
              className="hover:text-white transition-colors"
            >
              Compare
            </Link>
          </div>

          <p className="text-xs text-white/50">
            Data via NBA.com &middot; nba_api &middot;{" "}
            {new Date().getFullYear()} CourtSide
          </p>
        </div>
      </div>
    </footer>
  );
}
