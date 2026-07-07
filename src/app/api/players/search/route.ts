import { NextRequest, NextResponse } from "next/server";
import { searchPlayers } from "@/lib/queries/players";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") || "";
    if (q.length < 2) {
      return NextResponse.json([]);
    }
    const results = await searchPlayers(q, 8);
    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to search players:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
