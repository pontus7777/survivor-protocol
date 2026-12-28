export type ExpansionId = "base" | "sotv" | "sots" | "ac" | "hc";

export type RarityId =
  | "common"
  | "uncommon"
  | "legendary"
  | "boss"
  | "lunar"
  | "void"
  | "meal"
  | "hallowed"
  | "hex"
  | "page"
  | "equipment"
  | "lunar-equipment"
  | "elite-equipment";

export type Category = "damage" | "utility" | "healing" | "scrap";

export interface Item {
  slug: string;
  name: string;
  rarity: RarityId;
  expansion: ExpansionId;
  /** Empty when the category has not been confirmed yet. */
  categories: Category[];
  /** Base cooldown in seconds. Equipment only; null when unknown or none. */
  cooldown: number | null;
}

export interface Survivor {
  slug: string;
  name: string;
  title: string;
  expansion: ExpansionId;
  health: number;
  healthPerLevel: number;
  regen: number;
  regenPerLevel: number;
  damage: number;
  damagePerLevel: number;
  speed: number;
  armor: number;
}
