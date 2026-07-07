import { NextResponse } from "next/server";
import { getApproachingMilestones } from "@/lib/queries/milestones";

export async function GET() {
  try {
    const milestones = await getApproachingMilestones();
    return NextResponse.json(milestones);
  } catch (error) {
    console.error("Failed to fetch milestones:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
