import { NextResponse } from "next/server";
import { getTeams } from "@/lib/queries/teams";

export async function GET() {
  try {
    const teams = await getTeams();
    return NextResponse.json(teams);
  } catch (error) {
    console.error("Failed to fetch teams:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
