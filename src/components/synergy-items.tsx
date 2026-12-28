"use client";

import Link from "next/link";
import { useState } from "react";
import { rarities } from "@/lib/game";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";

const LIMIT = 6;
const row = "flex w-full items-center gap-3 p-1.5 text-left hover:bg-raised";

interface Entry {
  item: Pick<Item, "slug" | "name" | "image" | "rarity">;
  note: string;
}

/** Items with a short reason each. Long lists start folded. */
export function SynergyItems({ entries, onPick }: { entries: Entry[]; onPick?: (slug: string) => void }) {
  const [all, setAll] = useState(false);
  // One hidden item would take no less room than the button that reveals it.
  const shown = all || entries.length <= LIMIT + 1 ? entries : entries.slice(0, LIMIT);
  return (
    <div>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {shown.map(({ item, note }) => {
          const content = (
            <>
              <span className="tile w-13 shrink-0">
                <ItemArt item={item} />
              </span>
              <span className="min-w-0">
                <span className="block leading-tight font-medium">{item.name}</span>
                <span className="block text-base leading-snug text-mute">{note}</span>
              </span>
            </>
          );
          return (
            <li key={item.slug} style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}>
              {onPick ? (
                <button onClick={() => onPick(item.slug)} className={row}>
                  {content}
                </button>
              ) : (
                <Link href={`/items/${item.slug}`} prefetch={false} className={row}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length < entries.length && (
        <button className="chip mt-3" onClick={() => setAll(true)}>
          Show all {entries.length}
        </button>
      )}
    </div>
  );
}
