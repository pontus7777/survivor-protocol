import advice from "@/data/stack-advice.json";
import { formatValue } from "./stacking";
import type { Item } from "./types";

/*
 * When to stop taking more copies of an item.
 *
 * Items of one rarity cost the same, so a copy is worth taking while it still improves you about as much
 * as another item of that rarity would. The rule is our opinion: stop when one more copy makes you less
 * than 5% better for a common item, 10% for an uncommon or 20% for a legendary. Items that only work some
 * of the time need twice as much. An item that adds 15% per copy takes you from 100 to 115 the first time
 * (+15%), but from 295 to 310 the 14th time (+5.1%). A hard limit in the game always wins.
 *
 * Items whose effect can't be compared like that have a count we chose, in stack-advice.json.
 */

/** The least one more copy should improve you, in percent. */
export const worthwhile = { common: 5, uncommon: 10, legendary: 20 };

interface Gain {
  /** What one copy adds, as a share of what you have without the item. 0.15 is 15%. */
  each: number;
  /** What it adds to, after "+15% ". */
  to: string;
  /** Uses the attack's proc coefficient. */
  proc?: boolean;
  /** Deals base damage, so a stronger attack makes it matter less. */
  base?: boolean;
  /** When it works, if that's only some of the time. Follows "it only helps". */
  when?: string;
  /** The rarity of the item a void item replaces. */
  replaces?: keyof typeof worthwhile;
}

/** Items where every copy adds the same share of one thing, so the rule can be calculated. */
const gains: Record<string, Gain> = {
  "soldiers-syringe": { each: 0.15, to: "attack speed" },
  mocha: { each: 0.075, to: "attack speed" },
  "lens-makers-glasses": { each: 0.1, to: "damage on average" },
  "laser-scope": { each: 0.5, to: "critical strike damage" },
  crowbar: { each: 0.75, to: "damage to healthy enemies", when: "against enemies above 90% health" },
  "focus-crystal": { each: 0.2, to: "damage up close", when: "up close" },
  "armor-piercing-rounds": { each: 0.2, to: "damage to bosses", when: "against bosses" },
  "delicate-watch": { each: 0.2, to: "damage" },
  "ignition-tank": { each: 3, to: "burn damage", when: "if you set enemies on fire" },
  // Chance to trigger × damage dealt, as a share of the hit that triggered it.
  "atg-missile-mk-1": { each: 0.1 * 3, to: "damage on average", proc: true },
  "sticky-bomb": { each: 0.05 * 1.8, to: "damage on average", proc: true },
  polylute: { each: 0.25 * 0.6 * 3, to: "damage on average", proc: true, replaces: "uncommon" },
  "plasma-shrimp": { each: 0.4, to: "damage while you have a shield", replaces: "uncommon" },
  "tri-tip-dagger": { each: 0.1 * 2.4, to: "damage on average", proc: true, base: true },
  needletick: { each: 0.1 * 4, to: "damage on average", proc: true, base: true, replaces: "common" },
  "pauls-goat-hoof": { each: 0.14, to: "movement speed" },
  // 25% of normal speed is 17.24% of sprint speed, which is already 45% faster.
  "energy-drink": { each: 0.25 / 1.45, to: "sprint speed", when: "while you sprint" },
  "red-whip": { each: 0.3, to: "movement speed out of combat", when: "outside combat" },
  // Blocking a share of hits and adding armor both work out as this much more health.
  "tougher-times": { each: 0.15, to: "damage survived on average" },
  "rose-buckler": { each: 0.3, to: "damage survived while sprinting", when: "while you sprint" },
  "kinetic-dampener": { each: 0.3, to: "damage survived with a shield", when: "while you have a shield" },
  "personal-shield-generator": { each: 0.08, to: "total health" },
  "rejuvenation-rack": { each: 1, to: "healing", when: "when something heals you" },
};

/** The attack that sets off on-hit items. */
export interface Attack {
  /** Damage in percent of base damage. */
  damage: number;
  proc: number;
}
const plainAttack: Attack = { damage: 100, proc: 1 };

export interface StackValue {
  /** The last copy worth taking. Null when there's no reason to stop, 0 when every copy hurts. */
  stop: number | null;
  /** Limits come from the game, calculated counts from our rule, and suggested ones are our own judgment. */
  source: "limit" | "calculated" | "suggested";
  /** What the first copy and the last good one each improve, in percent. */
  gain?: {
    first: number;
    last: number;
    to: string;
    /** What you have at the stop, if you have 100 without the item. */
    total: number;
  };
  /** The copy count where the item stops doing more. */
  cap?: number;
  why: string;
}

const suggestions = advice as Record<string, { stop: number | null; why: string; limit?: boolean }>;

/** Copies needed to reach the end of a stat that can fill up, such as a 100% chance. */
function capOf(item: Item, proc: number) {
  for (const { curve } of item.stats) {
    if (curve?.maxCopies) return curve.maxCopies;
    if (curve?.type === "linear" && curve.max && curve.step > 0) {
      return Math.ceil(1 + (curve.max / proc - curve.first) / curve.step - 1e-9);
    }
  }
}

const lastOne = (cap: number) => `Copy ${cap} is the last one that adds anything.`;

export function stackValue(item: Item, attack = plainAttack): StackValue | null {
  if (item.rarity === "hex") {
    return { stop: 0, source: "suggested", why: "It's a curse, so every copy makes your run harder." };
  }
  const gain = gains[item.slug];
  const cap = capOf(item, gain?.proc ? attack.proc : 1);
  const suggested = suggestions[item.slug];
  if (suggested) {
    const { stop, why, limit } = suggested;
    return { stop, why, cap, source: limit ? "limit" : "suggested" };
  }
  if (!gain) return cap ? { stop: cap, cap, source: "limit", why: lastOne(cap) } : null;

  let { each } = gain;
  if (gain.proc) each *= attack.proc;
  if (gain.base) each *= 100 / attack.damage;
  const rarity = gain.replaces ?? (item.rarity as keyof typeof worthwhile);
  const least = worthwhile[rarity] * (gain.when ? 2 : 1);
  /** How much better copy n makes you than you were with one copy fewer, in percent. */
  const improves = (n: number) => (100 * each) / (1 + each * (n - 1));
  // The largest n where improves(n) is still at least the bar. The first copy always counts.
  const worth = Math.max(1, Math.floor(1 + 100 / least - 1 / each + 1e-9));
  const stop = Math.min(worth, cap ?? worth);
  const total = Math.round(100 + 100 * each * stop);
  const result = { stop, cap, gain: { first: improves(1), last: improves(stop), to: gain.to, total } };
  if (stop === cap) return { ...result, source: "limit", why: lastOne(cap) };
  const next = formatValue(improves(stop + 1), "%");
  const nextTotal = formatValue(Math.round(100 + 100 * each * (stop + 1)));
  return {
    ...result,
    source: "calculated",
    why:
      `One more would make it ${nextTotal}, which is only ${next} better. We stop below ${least}%` +
      (gain.when ? `, because it only helps ${gain.when}.` : ` for ${rarity} items.`),
  };
}

/** What one item costs from the chest that mostly gives its rarity, on the first stage. */
export const chestPrice: Partial<Record<Item["rarity"], number>> = {
  common: 25,
  uncommon: 50,
  legendary: 400,
};
