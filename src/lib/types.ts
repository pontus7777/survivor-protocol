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

export type StageId = "1" | "2" | "3" | "4" | "5" | "final" | "hidden";

export interface Monster {
  name: string;
  group: "boss" | "tough" | "common";
  /** Set when the monster only appears with this expansion turned on. */
  expansion: ExpansionId | null;
  /** The first stage of a run it can appear on. */
  stage: number;
}

/** In every text here, [[Name]] links to that environment or item. [[Name|other words]] changes the label. */
export interface Environment {
  slug: string;
  name: string;
  subtitle: string | null;
  stage: StageId;
  expansion: ExpansionId;
  about: string;
  /** The hint its Lunar Seer gives in the Bazaar. */
  dream: string | null;
  /** The side path it belongs to, as an id in environment-routes.json. Null for the normal run. */
  path: string | null;
  /** Its twin, for environments that change after looping. The change needs an expansion. */
  loop: { role: "before" | "after"; other: string; needs: ExpansionId } | null;
  /** Ways in that only this environment has. waysTo() adds the ones every normal stage shares. */
  ways: Way[];
  /** What comes next, when it isn't the usual next stage. */
  after: string | null;
  /** A spoiler's text is hidden until someone asks to see it. */
  finds: { name: string; text: string; pictures: Picture[]; spoiler?: boolean }[];
  altars: { note: string | null; spots: Picture[] } | null;
  monsters: Monster[];
  /** Shown with the monster list, or in its place when it's empty. */
  monsterNote: string | null;
}

export interface Picture {
  /** File in public/. */
  src: string;
  caption: string;
}

export type ArtifactShape = "square" | "circle" | "triangle" | "diamond";

export interface Artifact {
  slug: string;
  name: string;
  effect: string;
  expansion: ExpansionId;
  /** Nine shapes, in rows of three. */
  code: ArtifactShape[];
  /** Where the slab is. Some are in two halves. The environment is null when it isn't in one. */
  places: { environment: string | null; where: string; picture: string | null }[];
}

export interface Way {
  title: string;
  steps: string[];
}

export interface EnvironmentRoute {
  id: string;
  name: string;
  expansion: ExpansionId;
  intro: string;
  /** A stop lists its places, or takes every normal environment of a stage. */
  stops: { label: string; stage?: StageId; places?: string[]; text?: string }[];
}

export interface CombatStats {
  health: number;
  healthPerLevel: number;
  damage: number;
  damagePerLevel: number;
  speed: number;
  armor: number;
}

export type MonsterKind = "special" | "boss" | "tough" | "common" | "summoned";

/** Texts can link to other pages with [[Name]], as in Environment. */
export interface MonsterPage {
  slug: string;
  name: string;
  /** The line under a boss's name in its health bar. */
  title: string | null;
  kind: MonsterKind;
  family: string | null;
  expansion: ExpansionId;
  /** The game's internal names, as they appear in run reports. */
  bodies: string[];
  /** Other monsters this page covers, as the environments list them. */
  aliases: string[];
  /** Has a logbook picture in public/monsters/art. */
  art: boolean;
  /** Small picture in public/monsters, without the ending. */
  icon: string;
  about: string;
  stats: CombatStats | null;
  /** Its health grows faster than its stats say as a run goes on. */
  uniqueScaling: boolean;
  /** Later phases and smaller versions with their own stats. */
  forms: { name: string; stats: CombatStats }[];
  /** One hit above this share of its health, in percent, interrupts it. */
  stagger: number | null;
  /** Hits are in percent of its base damage. An attack can belong to one of the forms. */
  attacks: {
    name: string;
    text: string;
    form?: string;
    hits: { percent: number; note: string | null }[];
    /** Seconds until it can attack like this again, before Eclipse 7 halves it. */
    cooldown?: number;
  }[];
  beat: string[];
  /** Fights for the void, so it gets no speed or cooldown bonus from Eclipse. */
  voidTeam: boolean;
  /** What changes in this fight from an Eclipse level on. */
  eclipse: { level: number; text: string }[];
  /** Where it appears, for monsters that don't follow the environments' lists. */
  where: string | null;
  familyEvent: { name: string; when: string } | null;
  /** Ids of status effects. */
  effects: string[];
  /** Slug of its boss item. */
  drop: string | null;
  doubts: { question: string; why: string }[];
  wiki: string;
}

export type MonsterLinks = Record<string, Pick<MonsterPage, "slug" | "icon"> | undefined>;
