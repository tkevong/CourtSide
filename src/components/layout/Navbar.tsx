"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "next-themes";
import {
  Menu,
  X,
  Sun,
  Moon,
  Search,
  ChevronDown,
  BarChart3,
  Flame,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STAT_CATEGORIES } from "@/lib/constants";

const navLinks = [
  { href: "/leaderboards/scoring", label: "Leaderboards", icon: BarChart3 },
  { href: "/streaks", label: "Streaks", icon: Flame },
  { href: "/compare", label: "Compare", icon: Users },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-court-dark text-white shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold tracking-tight">
              Court<span className="text-primary">Side</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {/* Leaderboards with dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setLeaderboardOpen(true)}
              onMouseLeave={() => setLeaderboardOpen(false)}
            >
              <Link
                href="/leaderboards/scoring"
                className={cn(
                  "flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname.startsWith("/leaderboards")
                    ? "bg-white/15 text-primary-light"
                    : "hover:bg-white/10"
                )}
              >
                <BarChart3 className="w-4 h-4" />
                Leaderboards
                <ChevronDown className="w-3 h-3" />
              </Link>

              {leaderboardOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 rounded-lg bg-court-dark border border-white/10 shadow-xl py-1">
                  {STAT_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.value}
                      href={`/leaderboards/${cat.value}`}
                      className={cn(
                        "block px-4 py-2 text-sm transition-colors hover:bg-white/10",
                        pathname === `/leaderboards/${cat.value}` &&
                          "text-primary-light"
                      )}
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {navLinks.slice(1).map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    pathname.startsWith(link.href)
                      ? "bg-white/15 text-primary-light"
                      : "hover:bg-white/10"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right side: Search + Theme + Mobile toggle */}
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Search players"
            >
              <Search className="w-5 h-5" />
            </Link>

            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10">
          <div className="px-4 py-3 space-y-1">
            {STAT_CATEGORIES.map((cat) => (
              <Link
                key={cat.value}
                href={`/leaderboards/${cat.value}`}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname === `/leaderboards/${cat.value}`
                    ? "bg-white/15 text-primary-light"
                    : "hover:bg-white/10"
                )}
              >
                {cat.label}
              </Link>
            ))}
            <div className="border-t border-white/10 my-2" />
            {navLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  pathname.startsWith(link.href)
                    ? "bg-white/15 text-primary-light"
                    : "hover:bg-white/10"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
