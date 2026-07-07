import { NextRequest, NextResponse } from "next/server";
import { getPlayerGameLog } from "@/lib/queries/players";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");

    const logs = await getPlayerGameLog(id, page, pageSize);
    return NextResponse.json(logs);
  } catch (error) {
    console.error("Failed to fetch game log:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
