import { NextResponse } from "next/server";
import { getHistoricalStreaks } from "@/lib/queries/streaks";

export async function GET() {
  try {
    const streaks = await getHistoricalStreaks();
    return NextResponse.json(streaks);
  } catch (error) {
    console.error("Failed to fetch historical streaks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
