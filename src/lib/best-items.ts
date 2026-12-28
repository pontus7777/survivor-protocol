import data from "@/data/best-items.json";
import { type Attack, type StackValue, stackValue } from "./stack-value";
import type { Item } from "./types";

/** One recommended item. Picks are in order, best first. */
interface Pick {
  item: string;
  /** Why it suits this survivor. */
  why: string;
  /** Our own suggested count, for items where it can't be calculated. */
  copies?: number;
}

/** An item with the reason it does or doesn't suit this survivor. */
interface Note {
  item: string;
  why: string;
}

/** What the unranked items below the picks are good for. */
export const purposes = { damage: "Damage", survival: "Staying alive", movement: "Movement" };

export interface BestItems {
  /** The attack that sets off most item effects. */
  attack: Attack & { name: string };
  /** Damage in percent that critical chance adds to, when it turns into critical damage. */
  critBase?: number;
  picks: Pick[];
  /** Other items that suit this survivor, in no strict order. */
  more: Record<keyof typeof purposes, Note[]>;
  /** Items that do little here or get in the way. */
  avoid: Note[];
  /** Items we couldn't confirm either way. */
  unsure?: Note[];
}

export const bestItems = data as Record<string, BestItems>;

export interface Recommendation {
  rank: number;
  item: Item;
  why: string;
  copies: number;
  /** Set when the count is calculated and not our own suggestion. */
  value: StackValue | null;
}

/** A survivor's picks with their stack counts, without items the site doesn't know. */
export function recommendations(slug: string, items: Item[]): Recommendation[] {
  const best = bestItems[slug];
  if (!best) return [];
  return best.picks.flatMap(({ item: itemSlug, why, copies }, i) => {
    const item = items.find((x) => x.slug === itemSlug);
    if (!item) return [];
    const value = copies ? null : stackValue(item, best.attack, best.critBase && best.critBase / 100);
    return [{ rank: i + 1, item, why, copies: copies ?? value?.copies ?? 1, value }];
  });
}

/** Survivors that have this item among their picks, best rank first. */
export const recommendedOn = (item: string) =>
  Object.entries(bestItems)
    .map(([survivor, { picks }]) => ({ survivor, rank: picks.findIndex((p) => p.item === item) + 1 }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => a.rank - b.rank);
