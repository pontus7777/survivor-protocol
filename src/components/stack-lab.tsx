"use client";

import Link from "next/link";
import { useState } from "react";
import { rarities, rarityIds } from "@/lib/game";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";
import { StackCalculator } from "./stack-calculator";

/** Pick any item with a stacking formula and try different counts. */
export function StackLab({ items }: { items: Item[] }) {
  const [slug, setSlug] = useState(items[0].slug);
  const item = items.find((i) => i.slug === slug) ?? items[0];
  const { color } = rarities[item.rarity];
  return (
    <div className="frame p-6 sm:p-8" style={{ "--tier": color } as React.CSSProperties}>
      <div className="mb-6 flex flex-wrap items-end gap-5">
        <span className="tile w-24">
          <ItemArt item={item} eager />
        </span>
        <label className="min-w-0 grow">
          <span className="mb-1.5 block font-label text-lg text-mute">Item</span>
          <select
            value={item.slug}
            onChange={(e) => setSlug(e.target.value)}
            className="h-12 w-full max-w-md border border-line bg-coal px-3 text-lg"
          >
            {rarityIds.map((id) => {
              const group = items.filter((i) => i.rarity === id);
              return (
                group.length > 0 && (
                  <optgroup key={id} label={rarities[id].name}>
                    {group.map((i) => (
                      <option key={i.slug} value={i.slug}>
                        {i.name}
                      </option>
                    ))}
                  </optgroup>
                )
              );
            })}
          </select>
        </label>
        <Link href={`/items/${item.slug}`} className="btn">
          Open item page
        </Link>
      </div>
      <StackCalculator key={item.slug} stats={item.stats} />
    </div>
  );
}
