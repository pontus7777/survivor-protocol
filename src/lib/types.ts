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

/** How extra copies of an item change one of its numbers. */
export type StackType = "linear" | "hyperbolic" | "reciprocal" | "exponential" | "special" | "none";

/**
 * The numbers behind a stacking stat, with n copies:
 * - linear: first + step × (n − 1), never above max
 * - hyperbolic: 100 × (1 − 1 ÷ (first + step × n)^power)
 * - reciprocal: base + first ÷ (1 + step × (n − 1))
 * - exponential: first × step^(n − 1)
 * - reduction: 100 × (1 − first × step^(n − 1))
 */
export interface Curve {
  type: "linear" | "hyperbolic" | "reciprocal" | "exponential" | "reduction";
  first: number;
  step: number;
  power?: number;
  base?: number;
  max?: number;
  /** Copies past this one do nothing. */
  maxCopies?: number;
}

export interface ItemStat {
  label: string;
  stack: StackType;
  /** Shown instead of numbers when there is no curve. */
  text?: string;
  unit?: string;
  curve?: Curve;
}

export interface Item {
  slug: string;
  name: string;
  rarity: RarityId;
  expansion: ExpansionId;
  /** Empty when the category has not been confirmed yet. */
  categories: Category[];
  /** Base cooldown in seconds. Equipment only; null when unknown or none. */
  cooldown: number | null;
  /** What the item does, in plain text. */
  description: string | null;
  /** The same text with key numbers tagged, such as "<damage>25%</damage>". See ItemDescription. */
  descriptionMarkup: string | null;
  /** The game's short pickup text. */
  quote: string | null;
  stats: ItemStat[];
  /** How copies add up, when the stats alone don't say it. */
  stacking: string | null;
  softCap: string | null;
  /** File in public/, such as "/items/crowbar.webp". Null shows the stand-in symbol. */
  image: string | null;
  /** Names of the items a void item replaces. */
  corrupts: string[];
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
  image: string | null;
}
