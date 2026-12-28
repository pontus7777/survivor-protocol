import { cacheLife } from "next/cache";
import { db } from "./data";
import type { Run } from "./runs";

const runFields =
  "id, game_mode, difficulty, outcome, ending, duration_seconds, total_seconds, stages_cleared, played_at, is_modded, expansions, artifacts";
const playerFields =
  "player_number, survivor_slug, level, display_name, died, killer, kills, minion_kills, damage_dealt, minion_damage, damage_taken, items_collected, gold";

export async function getRun(id: string): Promise<Run | null> {
  "use cache";
  cacheLife("hours");
  if (!db || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data, error } = await db
    .from("runs")
    .select(
      `${runFields}, players:run_survivors(${playerFields}, items:run_items(item_slug, quantity, used_up, collected), pickups:run_pickups(position, item_slug, seconds, stage), damage_sources:run_damage_taken(source, damage))`,
    )
    .eq("id", id)
    .order("player_number", { referencedTable: "run_survivors" })
    .order("position", { referencedTable: "run_survivors.run_pickups" })
    .maybeSingle();
  // Thrown rather than returned, so a passing database problem isn't cached as a missing run.
  if (error) throw new Error(`Could not load the run: ${error.message}`);
  return data as unknown as Run | null;
}

export type RecentRun = Pick<Run, "outcome" | "difficulty" | "duration_seconds" | "stages_cleared"> & {
  id: string;
  players: { survivor_slug: string }[];
};

export async function getRecentRuns(): Promise<RecentRun[]> {
  "use cache";
  cacheLife("minutes");
  if (!db) return [];
  const { data, error } = await db
    .from("runs")
    .select("id, outcome, difficulty, duration_seconds, stages_cleared, players:run_survivors(survivor_slug, player_number)")
    .order("created_at", { ascending: false })
    .order("player_number", { referencedTable: "run_survivors" })
    .limit(10);
  if (error) console.error("Could not load recent runs from Supabase:", error.message);
  return (data ?? []) as RecentRun[];
}
