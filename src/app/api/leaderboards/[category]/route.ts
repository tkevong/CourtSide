import { NextRequest, NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/queries/leaderboards";
import type { PlayerToggle } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const { category } = await params;
    const searchParams = request.nextUrl.searchParams;
    const toggle = (searchParams.get("toggle") || "current") as PlayerToggle;
    const sortField = searchParams.get("sort") || undefined;
    const sortDir = (searchParams.get("dir") as "asc" | "desc") || "desc";
    const season = searchParams.get("season") || undefined;
    const team = searchParams.get("team") || undefined;
    const position = searchParams.get("position") || undefined;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "50");

    const entries = await getLeaderboard({
      category,
      toggle,
      season,
      team,
      position,
      sortField,
      sortDir,
      page,
      pageSize,
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error("Failed to fetch leaderboard:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
