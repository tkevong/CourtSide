import { NextResponse } from "next/server";
import { getPlayerProfile } from "@/lib/queries/players";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const profile = await getPlayerProfile(id);
    if (!profile) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }
    return NextResponse.json(profile);
  } catch (error) {
    console.error("Failed to fetch player:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
