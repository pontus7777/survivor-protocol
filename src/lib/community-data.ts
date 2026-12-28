import { cacheLife } from "next/cache";
import { db } from "./data";
import type { CommunityStats } from "./stats";

/** Null when the database can't be reached or doesn't have the function yet. */
export async function getCommunityStats(): Promise<CommunityStats | null> {
  "use cache";
  const { data, error } = db ? await db.rpc("community_stats") : { data: null, error: null };
  if (error) console.error("Could not load community stats from Supabase:", error.message);
  // A passing problem shouldn't stay on the page for an hour.
  if (data) cacheLife("hours");
  else cacheLife("minutes");
  return data as CommunityStats | null;
}
