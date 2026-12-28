import data from "@/data/synergies.json";
import doubts from "@/data/synergy-doubts.json";

/** Item slugs, each with what that item brings to the mechanic or gets out of it. */
type Notes = Record<string, string>;

/**
 * One game mechanic that links items. Every item in "from" helps every item in "to",
 * and every item in "against" works against every item in "to".
 */
export interface Synergy {
  id: string;
  name: string;
  why: string;
  from?: Notes;
  to: Notes;
  against?: Notes;
}

export const synergies = data as unknown as Synergy[];

export interface SynergyLink {
  synergy: Synergy;
  /** What the item itself brings or gets. */
  note: string;
  others: { slug: string; note: string }[];
}

function links(slug: string, side: "from" | "to" | "against", otherSide: "from" | "to" | "against") {
  return synergies.flatMap((synergy): SynergyLink[] => {
    const note = synergy[side]?.[slug];
    const others = Object.entries(synergy[otherSide] ?? {})
      .filter(([other]) => other !== slug)
      .map(([other, otherNote]) => ({ slug: other, note: otherNote }));
    return note && others.length ? [{ synergy, note, others }] : [];
  });
}

export function synergiesOf(slug: string) {
  return {
    helpedBy: links(slug, "to", "from"),
    helps: links(slug, "from", "to"),
    hurtBy: links(slug, "to", "against"),
    hurts: links(slug, "against", "to"),
    /** Pairs we expect to work together but couldn't confirm. */
    unsure: doubts.flatMap(({ items, why }) => {
      const other = items.find((i) => i !== slug);
      return items.includes(slug) && other ? [{ slug: other, note: why }] : [];
    }),
  };
}

export const hasSynergy = (slug: string) =>
  Object.values(synergiesOf(slug)).some((found) => found.length > 0);
