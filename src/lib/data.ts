import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import bundledItems from "@/data/items.json";
import bundledSurvivors from "@/data/survivors.json";
import type { Item, Survivor } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

/*
 * Reference data comes from Supabase once its two environment variables are set.
 * Until then, or if the database can't be reached, the site uses the copy in
 * src/data, which is also what supabase/seed.sql is generated from.
 */

export async function getItems(): Promise<Item[]> {
  "use cache";
  cacheLife("hours");
  if (db) {
    const { data, error } = await db
      .from("items")
      .select("slug, name, rarity, expansion:expansion_id, categories, cooldown:cooldown_seconds")
      .order("sort_order");
    if (data?.length) return data as Item[];
    console.error("Could not load items from Supabase:", error?.message ?? "table is empty");
  }
  return bundledItems as Item[];
}

export async function getSurvivors(): Promise<Survivor[]> {
  "use cache";
  cacheLife("hours");
  if (db) {
    const { data, error } = await db
      .from("survivors")
      .select(
        "slug, name, title, expansion:expansion_id, health, healthPerLevel:health_per_level, regen, regenPerLevel:regen_per_level, damage, damagePerLevel:damage_per_level, speed, armor",
      )
      .order("sort_order");
    if (data?.length) return data as Survivor[];
    console.error("Could not load survivors from Supabase:", error?.message ?? "table is empty");
  }
  return bundledSurvivors as Survivor[];
}
