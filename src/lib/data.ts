import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import itemDetails from "@/data/item-details.json";
import bundledItems from "@/data/items.json";
import survivorDetails from "@/data/survivor-details.json";
import bundledSurvivors from "@/data/survivors.json";
import type { Item, Survivor, SurvivorDetails } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;

/*
 * Reference data comes from Supabase once its two environment variables are set.
 * Until then, or if the database can't be reached, the site uses the copy in
 * src/data, which is also what supabase/seed.sql is generated from.
 */

const noDetails = {
  description: null,
  descriptionMarkup: null,
  quote: null,
  stats: [],
  stacking: null,
  softCap: null,
  image: null,
  corrupts: [],
};

export async function getItems(): Promise<Item[]> {
  "use cache";
  cacheLife("hours");
  if (db) {
    const { data, error } = await db
      .from("items")
      .select("slug, name, rarity, expansion:expansion_id, categories, cooldown:cooldown_seconds, description, descriptionMarkup:description_markup, quote, stats, stacking, softCap:soft_cap, image:image_path, corrupts")
      .order("sort_order");
    if (data?.length) return data as Item[];
    console.error("Could not load items from Supabase:", error?.message ?? "table is empty");
  }
  const details = itemDetails as Record<string, Partial<Item>>;
  return bundledItems.map((i) => ({ ...noDetails, ...i, ...details[i.slug] }) as Item);
}

export async function getSurvivors(): Promise<Survivor[]> {
  "use cache";
  cacheLife("hours");
  if (db) {
    const { data, error } = await db
      .from("survivors")
      .select(
        "slug, name, title, expansion:expansion_id, health, healthPerLevel:health_per_level, regen, regenPerLevel:regen_per_level, damage, damagePerLevel:damage_per_level, speed, armor, image:image_path",
      )
      .order("sort_order");
    if (data?.length) return data as Survivor[];
    console.error("Could not load survivors from Supabase:", error?.message ?? "table is empty");
  }
  return bundledSurvivors as Survivor[];
}

export async function getItem(slug: string) {
  return (await getItems()).find((i) => i.slug === slug);
}

/** Skills, skins and unlocks, keyed by survivor slug. These are not in the database yet. */
export const details = survivorDetails as Record<string, SurvivorDetails>;
