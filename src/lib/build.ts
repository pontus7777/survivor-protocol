import { bestItems } from "./best-items";
import { armorReduction, statsAtLevel } from "./game";
import { synergies } from "./synergies";
import type { Item, Survivor } from "./types";

/*
 * A build is a survivor, a level and items with counts. It lives in the page's address, such as
 * ?survivor=loader&level=10&items=crowbar.3,backup-magazine.1, so a link is all it takes to share one.
 */

export const maxLevel = 30;
const maxCopies = 999;

export interface Held {
  item: Item;
  count: number;
}

export interface Build {
  survivor: Survivor;
  level: number;
  /** In the order they were added. Equipment is in here too, always with one copy. */
  held: Held[];
}

export const isEquipment = (item: Item) => item.rarity.endsWith("equipment");
export const countOf = (held: Held[], slug: string) => held.find((h) => h.item.slug === slug)?.count ?? 0;

const clamp = (n: number, max: number) => Math.min(Math.max(Math.trunc(n) || 1, 1), max);

/** How many pieces of equipment fit. MUL-T carries two. */
const equipmentSlots = (survivor: Pick<Survivor, "slug">, held: Held[]) =>
  (survivor.slug === "mul-t" ? 2 : 1) + countOf(held, "functional-coupler");

/** Applies the game's own rules: void items replace what they corrupt, and only so much equipment fits. */
export function settle(build: Build): Build {
  const voids = build.held.filter((h) => h.item.corrupts.length > 0);
  const turnsInto = (item: Item) => voids.find((v) => v.item.corrupts.includes(item.name))?.item;
  const kept = build.held
    .filter((h) => !turnsInto(h.item))
    .map((h) => {
      const gained = build.held.filter((o) => turnsInto(o.item) === h.item).reduce((sum, o) => sum + o.count, 0);
      return { item: h.item, count: isEquipment(h.item) ? 1 : clamp(h.count + gained, maxCopies) };
    });
  // The newest equipment stays, like when you pick one up in the game.
  const carried = kept.filter((h) => isEquipment(h.item)).slice(-equipmentSlots(build.survivor, kept));
  return { ...build, held: kept.filter((h) => !isEquipment(h.item) || carried.includes(h)) };
}

export function parseBuild(params: URLSearchParams, survivors: Survivor[], items: Item[]): Build {
  const held = new Map<string, Held>();
  for (const part of (params.get("items") ?? "").split(",")) {
    const [slug, count] = part.split(".");
    const item = items.find((i) => i.slug === slug);
    if (item) held.set(slug, { item, count: clamp(Number(count), maxCopies) });
  }
  return settle({
    survivor: survivors.find((s) => s.slug === params.get("survivor")) ?? survivors[0],
    level: clamp(Number(params.get("level")), maxLevel),
    held: [...held.values()],
  });
}

export function buildQuery({ survivor, level, held }: Build) {
  const items = held.map((h) => `${h.item.slug}.${h.count}`).join(",");
  return `?survivor=${survivor.slug}${level > 1 ? `&level=${level}` : ""}${items && `&items=${items}`}`;
}

/** Sets how many copies are held. Zero removes the item. */
export function withCount(build: Build, item: Item, count: number): Build {
  const others = build.held.filter((h) => h.item !== item);
  if (count < 1) return settle({ ...build, held: others });
  const next = { item, count };
  const isNew = others.length === build.held.length;
  return settle({
    ...build,
    held: isNew ? [...build.held, next] : build.held.map((h) => (h.item === item ? next : h)),
  });
}

/** Items whose whole effect is in the totals. */
const counted = new Set([
  "soldiers-syringe", "mocha", "lens-makers-glasses", "laser-scope", "pauls-goat-hoof", "energy-drink", "bison-steak",
  "titanic-knurl", "pearl", "irradiant-pearl", "seared-steak", "personal-shield-generator", "tougher-times",
  "delicate-watch", "shaped-glass", "transcendence", "stone-flux-pauldron", "light-flux-pauldron", "alien-head",
  "purity", "hopoo-feather", "backup-magazine", "lysate-cell", "57-leaf-clover", "hex-of-pain",
  "prison-matrix", "sentry-key",
]);

/** Items with one always-on part in the totals, and what that part is. */
const partly: Record<string, string> = {
  "predatory-instincts": "critical chance",
  "harvesters-scythe": "critical chance",
  shatterspleen: "critical chance",
  "plasma-shrimp": "shield",
  "kinetic-dampener": "shield",
  "hardlight-afterburner": "extra Utility charges",
  "hearty-stew": "health regen",
  "earthbound-vessel": "extra jumps",
};

/** The items the totals leave out, fully or in part. Equipment only works when you use it, so it's never in them. */
export const uncounted = (held: Held[]) => ({
  fully: held.filter(({ item }) => !counted.has(item.slug) && !partly[item.slug] && !isEquipment(item)).map((h) => h.item),
  partly: held.flatMap(({ item }) => (partly[item.slug] ? [{ item, part: partly[item.slug] }] : [])),
});

/**
 * What the survivor's stats add up to on Rainstorm, with only the effects that always work.
 * Formulas are the game's, from the Damage, Health and Movement Speed pages of the Risk of Rain 2 Wiki.
 */
export function totals({ survivor, level, held }: Build) {
  const n = (slug: string) => countOf(held, slug);
  const one = (slug: string) => Math.min(n(slug), 1);
  const base = statsAtLevel(survivor, level);
  /** Flat health regen from items grows by 20% of itself each level. */
  const growth = 1 + 0.2 * (level - 1);
  const luck = n("57-leaf-clover") - n("purity");

  const curse = 2 ** n("shaped-glass") + 0.3 * n("hex-of-pain");
  const fullHealth =
    (base.health + 25 * n("bison-steak") + 40 * n("titanic-knurl") + 50 * n("seared-steak")) *
    (1 + 0.1 * (n("pearl") + n("irradiant-pearl")) + n("stone-flux-pauldron") + 0.05 * n("seared-steak"));
  const transcendence = n("transcendence");
  const shieldShare =
    0.08 * n("personal-shield-generator") +
    0.1 * one("plasma-shrimp") +
    0.04 * one("kinetic-dampener") +
    (transcendence && 1.25 + 0.25 * transcendence);
  const health = transcendence ? 1 : fullHealth / curse;
  const shield = (fullHealth * shieldShare) / curse;
  const armor = base.armor * (1 + 0.1 * n("irradiant-pearl") + 0.5 * one("prison-matrix"));

  const damage = base.damage * (2 ** n("shaped-glass") + 0.1 * n("irradiant-pearl"));
  const rolled =
    1 +
    10 * n("lens-makers-glasses") +
    10 * n("irradiant-pearl") +
    5 * (one("predatory-instincts") + one("harvesters-scythe") + one("shatterspleen"));
  // Railgunner only crits on weak points, always does there, and turns critical chance into critical damage.
  const weakPoints = survivor.slug === "railgunner";
  const miss = 1 - Math.min(rolled, 100) / 100;
  const critChance = weakPoints ? 100 : 100 * (luck < 0 ? (1 - miss) ** (1 - luck) : 1 - miss ** (1 + luck));
  const critDamage = 200 + 100 * n("laser-scope") + (weakPoints ? rolled : 0);
  const { attack } = bestItems[survivor.slug] ?? { attack: { name: "100% damage", damage: 100 } };
  const hit =
    damage * (attack.damage / 100) * (1 + 0.2 * n("delicate-watch")) * (1 + (critChance / 100) * (critDamage / 100 - 1));

  const faster =
    1 + 0.14 * n("pauls-goat-hoof") + 0.07 * n("mocha") + 0.1 * n("irradiant-pearl") + 0.15 * one("sentry-key");
  const slower = 1 + 0.5 * n("stone-flux-pauldron");
  const attackSpeed =
    (1 + 0.15 * n("soldiers-syringe") + 0.075 * n("mocha") + 0.1 * n("irradiant-pearl")) /
    (1 + n("light-flux-pauldron"));
  const purity = n("purity");
  const cooldown = 10 * 0.75 ** n("alien-head") * 0.5 ** n("light-flux-pauldron") - (purity && 1 + purity);

  return {
    attack: attack.name,
    weakPoints,
    damage,
    attackSpeed: 100 * Math.max(attackSpeed, 0.1),
    critChance,
    critDamage,
    hit,
    /** What a skill with a 10-second cooldown takes. */
    cooldown: Math.max(cooldown, 0.5),
    health,
    shield,
    regen:
      base.regen +
      (1.6 * n("titanic-knurl") + 2.5 * n("hearty-stew") + 0.1 * n("irradiant-pearl")) * growth,
    armor,
    block: 100 * (1 - 1 / (1 + 0.15 * n("tougher-times"))),
    effectiveHealth: (health + shield) / (1 - armorReduction(armor)),
    speed: (base.speed * faster) / slower,
    sprint: (base.speed * (1.45 * faster + 0.25 * n("energy-drink"))) / slower,
    jumps: n("hopoo-feather") + (n("earthbound-vessel") && 1 + 2 * n("earthbound-vessel")),
    secondary: n("backup-magazine"),
    utility: 2 * n("hardlight-afterburner"),
    special: n("lysate-cell"),
    luck,
  };
}

/** Which items in a build help each other or get in each other's way. */
export function teamwork(held: Held[]) {
  const inBuild = (notes: Record<string, string> = {}) =>
    held.filter((h) => notes[h.item.slug]).map((h) => ({ item: h.item, note: notes[h.item.slug] }));
  const between = (side: "from" | "against") =>
    synergies.flatMap((synergy) => {
      const givers = inBuild(synergy[side]);
      const takers = inBuild(synergy.to);
      const pairs = givers.some((g) => takers.some((t) => t.item !== g.item));
      return pairs ? [{ synergy, givers, takers }] : [];
    });
  return { good: between("from"), bad: between("against") };
}
