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

export interface Unlock {
  name: string;
  how: string;
}

export interface Skill {
  name: string;
  icon: string;
  /** The game's text. {d|350% damage} colors a part, {u|shown|Keyword} also names a keyword. */
  text: string;
  cooldown?: string;
  /** Proc coefficient, written out because many skills have several. */
  proc?: string;
  unlock?: Unlock;
  /** The game's own text has a wrong number, and ours is fixed. */
  corrected?: boolean;
  /** Versions this skill turns into, such as Void Fiend's corrupted skills. */
  forms?: Skill[];
}

export interface Skin {
  name: string;
  image: string;
  width: number;
  height: number;
  icon: string | null;
  expansion?: ExpansionId;
  unlock?: Unlock;
}

export interface SurvivorDetails {
  description: string;
  /** Ending lines for escaping and for vanishing. */
  win: string;
  lose: string;
  unlock: Unlock | null;
  /** The first skill in each slot is the default. */
  slots: { slot: string; skills: Skill[] }[];
  skins: Skin[];
}
