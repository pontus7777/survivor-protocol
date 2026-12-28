"use client";

import { useState } from "react";
import { rarities, rarityIds } from "@/lib/game";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";
import { fold } from "./item-browser";

/**
 * Every item as an icon, one press away. They are radio buttons, so the arrow keys step through them.
 */
export function ItemPicker({
  items,
  value,
  onChange,
}: {
  items: Item[];
  value: string;
  onChange: (slug: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [pointed, setPointed] = useState<string | null>(null);
  const needle = fold(query.trim());
  const shown = items.filter((i) => fold(i.name).includes(needle));
  const named = items.find((i) => i.slug === (pointed ?? value));

  return (
    <div className="frame flex flex-col p-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)]">
      <input
        type="search"
        aria-label="Find an item"
        placeholder="Find an item"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && shown.length) onChange(shown[0].slug);
        }}
        className="h-12 w-full shrink-0 border border-line bg-coal px-3 text-lg placeholder:text-mute"
      />
      <p aria-hidden className="mt-2 shrink-0 truncate font-label text-lg" style={{ color: named && rarities[named.rarity].color }}>
        {named?.name}
      </p>
      {/* The scrolling box is a div because browsers don't let a fieldset shrink. */}
      <div
        className="relative mt-2 -mr-2 max-h-60 min-h-0 overflow-y-auto pr-2 lg:max-h-none"
        onPointerLeave={() => setPointed(null)}
      >
        <fieldset>
          <legend className="sr-only">Item</legend>
          {shown.length === 0 && <p className="py-2 text-mute">No item has that name.</p>}
          {rarityIds.map((id) => {
            const group = shown.filter((i) => i.rarity === id);
            if (!group.length) return null;
            const { name, color } = rarities[id];
            return (
              <div key={id} className="mb-3" style={{ "--tier": color } as React.CSSProperties}>
                <p className="mb-1 font-label" style={{ color }}>
                  {name}
                </p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-1">
                  {group.map((item) => (
                    <label
                      key={item.slug}
                      title={item.name}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(item.slug)}
                      className="tile relative cursor-pointer has-checked:shadow-[inset_0_0_0_2px_var(--tier)] has-focus-visible:outline-2 has-focus-visible:outline-ember"
                    >
                      <input
                        type="radio"
                        name="item"
                        value={item.slug}
                        checked={item.slug === value}
                        onChange={() => onChange(item.slug)}
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      <ItemArt item={item} />
                      <span className="sr-only">{item.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </fieldset>
      </div>
    </div>
  );
}
