import type { Item } from "./types";

/*
 * How many copies of an item are worth taking.
 *
 * Items of one rarity cost the same, so a copy is worth taking while it still improves you about as much
 * as another item would. The rule: stop at the last copy that gives at least half of what the first gave.
 * An item that adds 15% per copy takes you from 100 to 115 the first time (+15%), but from 190 to 205 the
 * seventh time (+7.9%). In general that is 1 + 1 ÷ bonus copies, and never more than the hard cap.
 */

interface Gain {
  /** What one copy adds, as a share of what you have without the item. 0.15 is 15%. */
  each: number;
  /** What it adds to, after "+15% ". */
  to: string;
  /** Uses the attack's proc coefficient. */
  proc?: boolean;
  /** Deals base damage, so a stronger attack makes it matter less. */
  base?: boolean;
}

/** Items where every copy adds the same share of one thing, so the rule can be calculated. */
const gains: Record<string, Gain> = {
  "soldiers-syringe": { each: 0.15, to: "attack speed" },
  mocha: { each: 0.075, to: "attack speed" },
  "lens-makers-glasses": { each: 0.1, to: "damage on average" },
  "laser-scope": { each: 0.5, to: "critical strike damage" },
  crowbar: { each: 0.75, to: "damage to healthy enemies" },
  "focus-crystal": { each: 0.2, to: "damage up close" },
  "armor-piercing-rounds": { each: 0.2, to: "damage to bosses" },
  "delicate-watch": { each: 0.2, to: "damage" },
  "ignition-tank": { each: 3, to: "burn damage" },
  // Chance to trigger × damage dealt, as a share of the hit that triggered it.
  "atg-missile-mk-1": { each: 0.1 * 3, to: "damage on average", proc: true },
  "sticky-bomb": { each: 0.05 * 1.8, to: "damage on average", proc: true },
  polylute: { each: 0.25 * 0.6 * 3, to: "damage on average", proc: true },
  "plasma-shrimp": { each: 0.4, to: "damage while you have a shield" },
  "tri-tip-dagger": { each: 0.1 * 2.4, to: "damage on average", proc: true, base: true },
  needletick: { each: 0.1 * 4, to: "damage on average", proc: true, base: true },
  "pauls-goat-hoof": { each: 0.14, to: "movement speed" },
  // 25% of normal speed is 17.24% of sprint speed, which is already 45% faster.
  "energy-drink": { each: 0.25 / 1.45, to: "sprint speed" },
  "red-whip": { each: 0.3, to: "movement speed out of combat" },
  // Blocking a share of hits and adding armor both work out as this much more health.
  "tougher-times": { each: 0.15, to: "damage survived on average" },
  "oddly-shaped-opal": { each: 1, to: "damage survived out of danger" },
  "rose-buckler": { each: 0.3, to: "damage survived while sprinting" },
  "kinetic-dampener": { each: 0.3, to: "damage survived with a shield" },
  "personal-shield-generator": { each: 0.08, to: "total health" },
  pearl: { each: 0.1, to: "health" },
  "irradiant-pearl": { each: 0.1, to: "all stats" },
  "rejuvenation-rack": { each: 1, to: "healing" },
};

/** Items whose first copy does the job. What more copies change instead. */
const once: Record<string, string> = {
  "brilliant-behemoth": "More copies make the explosion wider, not stronger.",
  "death-mark": "More copies make the mark last longer, not hit harder.",
  "shattering-justice": "More copies make the armor loss last longer, not go deeper.",
  chronobauble: "More copies make the slow last longer, not get stronger.",
  "berzerkers-pauldron": "More copies make the frenzy last longer, not get stronger.",
  ukulele: "More copies reach more enemies, but don't hit any one enemy harder.",
  "happiest-mask": "More copies make ghosts last longer, not appear more often.",
  "h3ad-5t-v2": "More copies shorten the recharge, but the stomp hits just as hard.",
  "faulty-conductor": "One copy gives you the whole buff.",
  "prison-matrix": "Extra copies don't add more armor.",
  "beads-of-fealty": "Extra copies do nothing.",
};

/** The attack that sets off on-hit items. */
export interface Attack {
  /** Damage in percent of base damage. */
  damage: number;
  proc: number;
}
const plainAttack: Attack = { damage: 100, proc: 1 };

export interface StackValue {
  copies: number;
  /** What the first copy, the last good one and the one after it each improve, in percent. */
  gain?: { first: number; last: number; next: number; to: string };
  /** The copy count where the item stops doing more. */
  cap?: number;
  /** We only know where it stops working, not whether getting there is worth it. */
  capOnly?: boolean;
  why: string;
}

/** Copies needed to reach the end of a stat that can fill up, such as a 100% chance. */
function capOf(item: Item, proc: number) {
  for (const { curve } of item.stats) {
    if (curve?.maxCopies) return curve.maxCopies;
    if (curve?.type === "linear" && curve.max && curve.step > 0) {
      return Math.ceil(1 + (curve.max / proc - curve.first) / curve.step - 1e-9);
    }
  }
}

export function stackValue(item: Item, attack = plainAttack, critBase?: number): StackValue | null {
  if (once[item.slug]) return { copies: 1, why: once[item.slug] };

  const isCrit = item.slug === "lens-makers-glasses";
  const gain = gains[item.slug];
  // Railgunner adds critical chance to her critical damage, which has no upper limit.
  const cap = isCrit && critBase ? undefined : capOf(item, gain?.proc ? attack.proc : 1);
  if (!gain) {
    if (!cap) return null;
    return { copies: cap, cap, capOnly: true, why: `Copy ${cap} is the last one that adds anything.` };
  }

  let { each } = gain;
  if (gain.proc) each *= attack.proc;
  if (gain.base) each *= 100 / attack.damage;
  if (isCrit && critBase) each /= critBase;
  const worth = Math.floor(1 + 1 / each + 1e-9);
  const copies = Math.min(worth, cap ?? worth);
  const improves = (n: number) => (n > (cap ?? n) ? 0 : (100 * each) / (1 + each * (n - 1)));
  return {
    copies,
    cap,
    gain: {
      first: improves(1),
      last: improves(copies),
      next: improves(copies + 1),
      to: isCrit && critBase ? "weak point damage" : gain.to,
    },
    why:
      copies === cap
        ? `Copy ${cap} is the last one that adds anything.`
        : "After this, a copy gives less than half of what the first one did.",
  };
}

/** What one item costs from the chest that mostly gives its rarity, on the first stage. */
export const chestPrice: Partial<Record<Item["rarity"], number>> = {
  common: 25,
  uncommon: 50,
  legendary: 400,
};
