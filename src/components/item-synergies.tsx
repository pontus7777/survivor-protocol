"use client";

import { useState } from "react";
import { rarities } from "@/lib/game";
import { type SynergyLink, synergiesOf } from "@/lib/synergies";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";

const LIMIT = 6;

/** What helps an item, what it helps and what gets in its way. */
export function ItemSynergies({
  item,
  items,
  onPick,
}: {
  item: Item;
  items: Item[];
  onPick: (slug: string) => void;
}) {
  const { helpedBy, helps, hurtBy, hurts } = synergiesOf(item.slug);
  const sections: [string, SynergyLink[]][] = [
    [`Makes ${item.name} better`, helpedBy],
    [`${item.name} makes these better`, helps],
    [`Works against ${item.name}`, hurtBy],
    [`${item.name} works against these`, hurts],
  ];
  const filled = sections.filter(([, links]) => links.length > 0);
  if (!filled.length) {
    return <p className="text-mute">We haven&apos;t listed any synergies for {item.name} yet.</p>;
  }
  return (
    <div className="space-y-10">
      {filled.map(([title, links]) => (
        <section key={title}>
          <h3 className="mb-4 text-3xl">{title}</h3>
          <div className="space-y-6">
            {links.map((link) => (
              <Mechanic key={link.synergy.id} link={link} items={items} onPick={onPick} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Mechanic({
  link: { synergy, others },
  items,
  onPick,
}: {
  link: SynergyLink;
  items: Item[];
  onPick: (slug: string) => void;
}) {
  const [all, setAll] = useState(false);
  const known = others.flatMap(({ slug, note }) => {
    const item = items.find((i) => i.slug === slug);
    return item ? [{ item, note }] : [];
  });
  if (!known.length) return null;
  // One hidden item would take no less room than the button that reveals it.
  const shown = all || known.length <= LIMIT + 1 ? known : known.slice(0, LIMIT);
  return (
    <div className="border-t border-line pt-4">
      <h4 className="font-label text-xl font-medium">{synergy.name}</h4>
      <p className="mt-0.5 max-w-prose text-mute">{synergy.why}</p>
      <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {shown.map(({ item, note }) => (
          <li key={item.slug} style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}>
            <button
              onClick={() => onPick(item.slug)}
              className="flex w-full items-center gap-3 p-1.5 text-left hover:bg-raised"
            >
              <span className="tile w-13 shrink-0">
                <ItemArt item={item} />
              </span>
              <span className="min-w-0">
                <span className="block leading-tight font-medium">{item.name}</span>
                <span className="block text-base leading-snug text-mute">{note}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {shown.length < known.length && (
        <button className="chip mt-3" onClick={() => setAll(true)}>
          Show all {known.length}
        </button>
      )}
    </div>
  );
}
