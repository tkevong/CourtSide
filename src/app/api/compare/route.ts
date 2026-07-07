import { NextRequest, NextResponse } from "next/server";
import { getPlayerProfile } from "@/lib/queries/players";

export async function GET(request: NextRequest) {
  try {
    const ids = request.nextUrl.searchParams.get("ids")?.split(",") || [];
    const players = (
      await Promise.all(ids.map((id) => getPlayerProfile(id.trim())))
    ).filter(Boolean);

    return NextResponse.json({ players });
  } catch (error) {
    console.error("Failed to fetch comparison:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
