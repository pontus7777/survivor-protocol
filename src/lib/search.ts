import { fold } from "./fold";

/** One thing the site search can find. Sent to the browser as /search.json. */
export interface SearchEntry {
  name: string;
  /** What it is, such as "Legendary item" or "Stage 2". */
  kind: string;
  href: string;
  image?: string;
  /** Color of the frame around the picture. */
  color?: string;
  /** Other names people may search for. */
  aliases?: string[];
}

/** How well a name fits, lower is better: starts with the text, has a word that does, or contains every word typed. */
function rank(name: string, needle: string) {
  const text = fold(name);
  if (text === needle) return 0;
  if (text.startsWith(needle)) return 1;
  if (text.includes(` ${needle}`)) return 2;
  return needle.split(/\s+/).every((word) => text.includes(word)) ? 3 : Infinity;
}

export function search(entries: SearchEntry[], query: string, limit = 12) {
  const needle = fold(query.trim());
  if (!needle) return [];
  return entries
    .map((entry) => ({ entry, rank: Math.min(...[entry.name, ...(entry.aliases ?? [])].map((n) => rank(n, needle))) }))
    .filter((r) => r.rank < Infinity)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((r) => r.entry);
}
