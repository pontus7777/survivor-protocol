import { rarities } from "./game";
import { hasCurve } from "./stacking";
import type { Item } from "./types";

/** Search results cut descriptions off at about this many characters. */
const maxLength = 160;

const isEquipment = (item: Item) => item.rarity.endsWith("equipment");

/** "Common item", "Lunar equipment" and so on. */
export const itemKind = (item: Item) =>
  isEquipment(item) ? rarities[item.rarity].name : `${rarities[item.rarity].name} item`;

export function itemTitle(item: Item) {
  const kind = isEquipment(item) ? "Equipment" : "Item";
  return `${item.name} - Risk of Rain 2 ${kind}${item.stats.some(hasCurve) ? " Stacking" : ""}`;
}

export function itemDescription(item: Item) {
  const effect = (item.description ?? item.quote ?? itemKind(item)).replace(/\s+/g, " ");
  const text = `${item.name} in Risk of Rain 2 (RoR2): ${effect}`;
  if (text.length > maxLength) return `${text.slice(0, maxLength).replace(/[\s,.;:(+]+\S*$/, "")}…`;
  const more = " See the numbers for 1, 2, 5 and 10 copies.";
  return item.stats.some(hasCurve) && text.length + more.length <= maxLength ? text + more : text;
}
