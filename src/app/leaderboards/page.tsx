import { redirect } from "next/navigation";

export default function LeaderboardsIndex() {
  redirect("/leaderboards/scoring");
}
