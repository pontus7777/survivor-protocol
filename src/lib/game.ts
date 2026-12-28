import type { Category, ExpansionId, RarityId, Survivor } from "./types";

/** Colors follow each expansion's logo, a little lighter so they work as text. */
export const expansions: Record<
  ExpansionId,
  { name: string; short: string; released: string; color: string; icon?: string }
> = {
  base: { name: "Base game", short: "Base", released: "2020", color: "#f5923a" },
  sotv: { name: "Survivors of the Void", short: "Void", released: "2022", color: "#ff5ca8", icon: "/expansions/sotv.webp" },
  sots: { name: "Seekers of the Storm", short: "Storm", released: "2024", color: "#45c795", icon: "/expansions/sots.webp" },
  ac: { name: "Alloyed Collective", short: "Alloyed", released: "2025", color: "#2fc1e4", icon: "/expansions/ac.webp" },
  hc: { name: "Hallowed Concepts", short: "Hallowed", released: "2026", color: "#c275ff", icon: "/expansions/hc.webp" },
};
export const expansionIds = Object.keys(expansions) as ExpansionId[];

export const rarities: Record<RarityId, { name: string; color: string }> = {
  common: { name: "Common", color: "#e9e9e4" },
  uncommon: { name: "Uncommon", color: "#7fd14b" },
  legendary: { name: "Legendary", color: "#ee5f4a" },
  boss: { name: "Boss", color: "#f2d53c" },
  lunar: { name: "Lunar", color: "#5aa2ff" },
  void: { name: "Void", color: "#e480c8" },
  meal: { name: "Meal", color: "#e3b07a" },
  hallowed: { name: "Hallowed", color: "#7fd9c4" },
  hex: { name: "Hex", color: "#a98bf0" },
  page: { name: "N'tormat page", color: "#c9b98f" },
  equipment: { name: "Equipment", color: "#f5923a" },
  "lunar-equipment": { name: "Lunar equipment", color: "#8bbcff" },
  "elite-equipment": { name: "Elite equipment", color: "#ffbe5c" },
};
export const rarityIds = Object.keys(rarities) as RarityId[];

export const categories: Record<Category, string> = {
  damage: "Damage",
  utility: "Utility",
  healing: "Healing",
  scrap: "Scrap",
};
export const categoryIds = Object.keys(categories) as Category[];

/** Takes a page name, or "Page#Section". */
export const wikiUrl = (name: string) =>
  `https://riskofrain2.wiki.gg/wiki/${name.replaceAll(" ", "_").split("#").map(encodeURIComponent).join("#")}`;

/** Base stats grow by a fixed amount for each level after the first. */
export function statsAtLevel(s: Survivor, level: number) {
  const n = level - 1;
  return {
    health: s.health + s.healthPerLevel * n,
    regen: s.regen + s.regenPerLevel * n,
    damage: s.damage + s.damagePerLevel * n,
    speed: s.speed,
    armor: s.armor,
  };
}

/** Share of incoming damage that positive armor removes. */
export const armorReduction = (armor: number) => armor / (100 + armor);

export const difficulties = {
  drizzle: { name: "Drizzle", armor: 70, regen: 1.5, note: "+70 armor, +50% regen" },
  rainstorm: { name: "Rainstorm", armor: 0, regen: 1, note: "No stat changes" },
  monsoon: { name: "Monsoon", armor: 0, regen: 0.6, note: "40% less regen" },
} as const;
export type DifficultyId = keyof typeof difficulties;
export const difficultyIds = Object.keys(difficulties) as DifficultyId[];

/** At most two decimals, without trailing zeros. */
export const round = (n: number) => String(Math.round(n * 100) / 100);
