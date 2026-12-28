import data from "@/data/item-priority.json";
import { bestItems } from "./best-items";
import { type StackValue, stackValue } from "./stack-value";
import { synergiesOf } from "./synergies";
import type { Item } from "./types";

/*
 * Every item in order of priority for one survivor.
 *
 * score = power × fit + list + teamwork − loss
 * - power: what one copy does for an average survivor, 0 to 100. Our own estimate.
 * - fit: how much the survivor gets out of what the item needs, such as attack speed.
 * - list: bonus for "Also good" on the survivor's page, or a penalty for "Not worth it".
 * - teamwork: a bonus for each top pick it works with, and a penalty for each it gets in the way of.
 * - loss: a penalty for void items that replace a top pick.
 *
 * The survivor's ranked picks always come first, in the order their own page gives.
 */

/** What to say when a survivor gets a lot (good) or little (bad) out of something. */
const traits = {
  attackSpeed: { good: "gets a lot out of attack speed", bad: "gets little out of attack speed" },
  onHit: { good: "hits often enough to set off on-hit effects a lot", bad: "hits too rarely for on-hit effects" },
  crit: { good: "gets a lot out of critical strikes", bad: "gets little out of extra critical chance" },
  bigHits: { good: "has single hits strong enough to make the most of it", bad: "has few single hits strong enough for it" },
  cooldowns: { good: "relies on skills with cooldowns", bad: "doesn't rely on cooldowns" },
  secondary: { good: "gets a lot out of the Secondary skill", bad: "gets little out of extra Secondary uses" },
  utility: { good: "gets a lot out of the Utility skill", bad: "gets little out of extra Utility uses" },
  special: { good: "gets a lot out of extra Special uses", bad: "gets little out of extra Special uses" },
  sprint: { good: "can fight while sprinting", bad: "rarely sprints in a fight" },
  still: { good: "can fight from one spot", bad: "is safest on the move" },
  close: { good: "fights up close", bad: "fights from far away" },
  drones: { good: "fights well with drones and other helpers", bad: "gets little out of drones" },
  equipment: { good: "can carry two pieces of equipment", bad: "gets little out of equipment" },
  health: { good: "gets a lot out of extra health", bad: "already has plenty of health" },
  healing: { good: "gets a lot out of healing", bad: "gets little out of healing" },
  defense: { good: "needs the protection", bad: "is already well protected" },
  mobility: { good: "needs the mobility", bad: "doesn't need the mobility" },
  burn: { good: "sets enemies on fire", bad: "doesn't set enemies on fire" },
  debuffs: { good: "puts many debuffs on enemies", bad: "puts few debuffs on enemies" },
  crowds: { good: "needs help against groups", bad: "already handles groups well" },
};
type Trait = keyof typeof traits;

interface PriorityData {
  /** 0 is no use, 2 is good and 3 is what the survivor is built around. Traits left out are 1, the usual. */
  survivors: Record<string, Partial<Record<Trait, number>>>;
  items: Record<string, { power: number; uses?: Trait[] }>;
  unranked: { why: string; items: string[] }[];
}
const { survivors, items: ratings, unranked } = data as unknown as PriorityData;

/** What a level is worth, from no use to built around it. */
const fits = [0.5, 1, 1.2, 1.35];

export const tiers = {
  first: { name: "Get first", from: Infinity },
  great: { name: "Great", from: 66 },
  good: { name: "Good", from: 52 },
  fine: { name: "Fine", from: 40 },
  low: { name: "Low priority", from: -Infinity },
  skip: { name: "Skip", from: NaN },
};
export type TierId = keyof typeof tiers;
export const tierIds = Object.keys(tiers) as TierId[];

export interface Ranked {
  item: Item;
  tier: TierId;
  score: number;
  /** Full sentences on why it's here. */
  reasons: string[];
  /** About how many to get. Null for items to skip, equipment and items without a count. */
  copies: number | null;
  /** Where the count comes from, when it's calculated and not our own suggestion. */
  value: StackValue | null;
}

const isEquipment = (item: Item) => item.rarity.endsWith("equipment");
const listed = (names: string[]) =>
  new Intl.ListFormat("en", { type: "conjunction" }).format(names);

function rank(survivor: { slug: string; name: string }, item: Item, picks: Item[]): Ranked | null {
  const best = bestItems[survivor.slug];
  const find = (notes: { item: string; why: string }[] = []) => notes.find((n) => n.item === item.slug);
  const pick = find(best?.picks);
  const more = find(Object.values(best?.more ?? {}).flat());
  const avoid = find(best?.avoid);
  const rating = ratings[item.slug];
  // Items outside the ranking still count for a survivor with a special use for them, such as Drifter's scrap.
  if ((!rating && !pick && !more && !avoid) || find(best?.unsure)) return null;

  const level = (trait: Trait) => survivors[survivor.slug]?.[trait] ?? 1;
  const { power, uses = [] } = rating ?? { power: 40 };
  const fit = uses.length ? uses.reduce((sum, t) => sum + fits[level(t)], 0) / uses.length : 1;

  const { helpedBy, helps, hurtBy, hurts } = synergiesOf(item.slug);
  const others = (links: typeof helps) => new Set(links.flatMap((l) => l.others.map((o) => o.slug)));
  const good = others([...helpedBy, ...helps]);
  const bad = others([...hurtBy, ...hurts]);
  const lost = picks.filter((p) => item.corrupts.includes(p.name));
  const clashes = picks.filter((p) => bad.has(p.slug) && !lost.includes(p));
  const partners = picks.filter((p) => p !== item && good.has(p.slug) && !lost.includes(p) && !clashes.includes(p));

  const score =
    power * fit +
    (more ? 12 : 0) -
    (avoid ? 25 : 0) +
    3 * Math.min(partners.length, 3) -
    5 * clashes.length -
    12 * lost.length;

  const tier: TierId = pick
    ? "first"
    : avoid
      ? "skip"
      : (tierIds.find((id) => score >= tiers[id].from) ?? "low");

  const suggested = best?.picks.find((p) => p.item === item.slug)?.copies;
  const value =
    suggested || avoid || isEquipment(item)
      ? null
      : stackValue(item, best?.attack, best?.critBase && best.critBase / 100);
  // Where an item stops working says nothing about how many are worth getting.
  const copies = suggested ?? (value && !value.capOnly ? value.copies : null);

  const written = pick ?? more ?? avoid;
  const reasons = [
    ...(written
      ? [written.why]
      : uses.flatMap((t) => {
          const l = level(t);
          return l === 1 ? [] : [`${survivor.name} ${traits[t][l ? "good" : "bad"]}.`];
        })),
    ...(partners.length ? [`Works with ${listed(partners.slice(0, 3).map((p) => p.name))} from the top picks.`] : []),
    ...(clashes.length ? [`Gets in the way of ${listed(clashes.map((p) => p.name))}.`] : []),
    ...(lost.length ? [`Replaces your ${listed(lost.map((p) => p.name))}.`] : []),
  ];
  return {
    item,
    tier,
    score,
    reasons: reasons.length ? reasons : [`Does about as much for ${survivor.name} as for anyone else.`],
    copies,
    value: copies ? value : null,
  };
}

/** All items for a survivor, best first. Equipment has its own list because you only carry one. */
export function itemPriority(survivor: { slug: string; name: string }, items: Item[]) {
  const order = bestItems[survivor.slug]?.picks.map((p) => p.item) ?? [];
  const picks = order.flatMap((slug) => items.find((i) => i.slug === slug) ?? []);
  const place = (r: Ranked) => (r.tier === "first" ? order.indexOf(r.item.slug) : order.length);
  const ranked = items
    .flatMap((item) => rank(survivor, item, picks) ?? [])
    .sort(
      (a, b) => tierIds.indexOf(a.tier) - tierIds.indexOf(b.tier) || place(a) - place(b) || b.score - a.score,
    );

  const unsure = bestItems[survivor.slug]?.unsure ?? [];
  const isRanked = new Set(ranked.map((r) => r.item.slug));
  const without = (why: string, slugs: string[]) => ({
    why,
    items: items.filter((i) => slugs.includes(i.slug) && !isRanked.has(i.slug)),
  });
  return {
    items: ranked.filter((r) => !isEquipment(r.item)),
    equipment: ranked.filter((r) => isEquipment(r.item)),
    unranked: [
      ...unsure.map((n) => without(`We couldn't confirm this one. ${n.why}`, [n.item])),
      ...unranked.map((u) => without(u.why, u.items)),
      without(
        "New to the site, so we haven't rated these yet.",
        items.map((i) => i.slug).filter((s) => !ratings[s] && !unranked.some((u) => u.items.includes(s))),
      ),
    ].filter((group) => group.items.length > 0),
  };
}
