/* Apart from interactables.ts, so the page doesn't send its data to the browser twice. */

import type { ExpansionId, RarityId } from "./types";

export type InteractableGroup = "chests" | "shrines" | "printers" | "drones" | "void" | "other" | "bazaar";
export type Payment = "free" | "gold" | "lunar" | "health" | "items";

export interface Odds {
  /** A rarity, or anything else with its own label. */
  what: string;
  label?: string;
  percent: number;
}
export interface Chances {
  title?: string;
  odds: Odds[];
  /** The numbers aren't parts of one whole, so they get no bar. */
  separate?: boolean;
}
export interface Interactable {
  id: string;
  name: string;
  aliases?: string[];
  group: InteractableGroup;
  expansion: ExpansionId;
  /** Wiki page or "Page#Section", when it isn't simply the name. */
  wiki?: string;
  /** Lucide symbol, used when there is no picture. */
  icon: string;
  image?: string;
  /** Drones have a rarity. */
  rarity?: RarityId;
  pay: Payment;
  /** Prices at the start of a run for one player. They grow, see prices.ts. */
  gold?: { base: number; label?: string }[];
  /** Any other price, in words. */
  cost?: string;
  /** Gold it pays out at the start of a run. */
  gives?: number;
  what: string;
  /** May hold [[links]], like the environment texts. */
  how: string[];
  chances?: Chances[];
  table?: { head: string[]; rows: string[][] };
  items?: string[];
  stages?: string[];
  /** The first stage it can appear on, when that isn't the first. */
  from?: string;
}
export interface Portal {
  name: string;
  expansion: ExpansionId;
  color: string;
  /** Wiki page or "Page#Section", when it isn't simply the name. */
  wiki?: string;
  /** Shown in an oval frame instead of the drawn portal. */
  image?: string;
  to: string;
  how: string;
}

export const interactableGroups: Record<InteractableGroup, { name: string; one: string; why: string }> = {
  chests: { name: "Chests and shops", one: "Chest or shop", why: "Where most of your items come from." },
  shrines: { name: "Shrines and altars", one: "Shrine or altar", why: "Risks and trades. You never have to use one." },
  printers: { name: "Printers and scrap", one: "Printer or trade", why: "Turn what you don't need into what you do." },
  drones: { name: "Drones", one: "Drone", why: "Allies that follow you from stage to stage until they die." },
  void: { name: "Void", one: "Void", why: "Void items and gold, paid for with health or a fight." },
  other: { name: "Everything else", one: "Interactable", why: "Gold, information and ways forward." },
  bazaar: { name: "Only in one place", one: "Interactable", why: "Each of these belongs to a single stage." },
};
export const interactableGroupIds = Object.keys(interactableGroups) as InteractableGroup[];

export const payments: Record<Payment, string> = {
  free: "Free",
  gold: "Gold",
  lunar: "Lunar Coins",
  health: "Health",
  items: "Items",
};
export const paymentIds = Object.keys(payments) as Payment[];
