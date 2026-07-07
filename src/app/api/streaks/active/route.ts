import { NextResponse } from "next/server";
import { getActiveStreaks } from "@/lib/queries/streaks";

export async function GET() {
  try {
    const streaks = await getActiveStreaks();
    return NextResponse.json(streaks);
  } catch (error) {
    console.error("Failed to fetch active streaks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
