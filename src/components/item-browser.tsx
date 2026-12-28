"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  categories,
  categoryIds,
  expansionIds,
  expansions,
  rarities,
  rarityIds,
} from "@/lib/game";
import type { Category, ExpansionId, Item, RarityId } from "@/lib/types";
import { ItemArt } from "./item-art";
import { ItemDescription } from "./item-description";

export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’.-]/g, "")
    .toLowerCase();

/** Next keeps visited pages alive, so a new link has to start with fresh filters. */
export function ItemBrowser({ items }: { items: Item[] }) {
  const params = useSearchParams();
  return <Browser key={params.toString()} items={items} q={params.get("q")} rarity={params.get("rarity")} />;
}

/** Also used without filters as the loading state, which is the version search engines read. */
export function Browser({
  items,
  q,
  rarity: initialRarity,
}: {
  items: Item[];
  q?: string | null;
  rarity?: string | null;
}) {
  const [query, setQuery] = useState(q ?? "");
  const [rarity, setRarity] = useState<RarityId | null>(
    rarityIds.find((id) => id === initialRarity) ?? null,
  );
  const [category, setCategory] = useState<Category | null>(null);
  const [owned, setOwned] = useState<ExpansionId[]>(expansionIds);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const needle = fold(query.trim());
  const shown = items.filter(
    (i) =>
      (fold(i.name).includes(needle) || fold(i.description ?? "").includes(needle)) &&
      (!rarity || i.rarity === rarity) &&
      (!category || i.categories.includes(category)) &&
      owned.includes(i.expansion),
  );
  const selected = items.find((i) => i.slug === selectedSlug);
  const reset = () => {
    setQuery("");
    setRarity(null);
    setCategory(null);
    setOwned(expansionIds);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="space-y-4">
          <input
            type="search"
            aria-label="Search items"
            placeholder="Search by name or effect"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-13 w-full border border-line bg-panel px-4 text-lg placeholder:text-mute"
          />
          <Filter label="Rarity">
            {rarityIds.map((id) => (
              <button
                key={id}
                className="chip"
                style={{ "--chip": rarities[id].color } as React.CSSProperties}
                aria-pressed={rarity === id}
                onClick={() => setRarity(rarity === id ? null : id)}
              >
                {rarities[id].name}
              </button>
            ))}
          </Filter>
          <Filter label="Type">
            {categoryIds.map((id) => (
              <button
                key={id}
                className="chip"
                aria-pressed={category === id}
                onClick={() => setCategory(category === id ? null : id)}
              >
                {categories[id]}
              </button>
            ))}
          </Filter>
          <Filter label="Content you own">
            {expansionIds.map((id) => (
              <button
                key={id}
                className="chip"
                aria-pressed={owned.includes(id)}
                onClick={() =>
                  setOwned(owned.includes(id) ? owned.filter((o) => o !== id) : [...owned, id])
                }
              >
                {expansions[id].name}
              </button>
            ))}
          </Filter>
        </div>

        <p role="status" className="mt-6 text-mute">
          Showing {shown.length} of {items.length}
        </p>

        {shown.length === 0 && (
          <div className="frame mt-4 p-8">
            <p className="mb-4 text-lg">No items match these filters.</p>
            <button className="btn" onClick={reset}>
              Clear filters
            </button>
          </div>
        )}

        {rarityIds.map((id) => {
          const group = shown.filter((i) => i.rarity === id);
          if (!group.length) return null;
          return (
            <section key={id} className="mt-8" style={{ "--tier": rarities[id].color } as React.CSSProperties}>
              <h2 className="mb-3 flex items-baseline gap-3 text-3xl" style={{ color: rarities[id].color }}>
                {rarities[id].name}
                <span className="font-label text-lg text-mute">{group.length}</span>
              </h2>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-x-2 gap-y-4">
                {group.map((item) => (
                    <li key={item.slug}>
                      {/* A real link, so search engines and "open in new tab" reach the item's page. */}
                      <Link
                        href={`/items/${item.slug}`}
                        prefetch={false}
                        className="group block w-full text-center"
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                          e.preventDefault();
                          setSelectedSlug(item.slug);
                        }}
                        aria-current={item.slug === selectedSlug || undefined}
                      >
                        <span className="tile group-aria-[current]:shadow-[0_0_0_2px_var(--tier)]">
                          <ItemArt item={item} />
                        </span>
                        <span className="mt-1.5 block font-label text-base leading-tight text-mute group-hover:text-ink group-aria-[current]:text-ink">
                          {item.name}
                        </span>
                      </Link>
                    </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <aside
        aria-live="polite"
        className={`${selected ? "" : "hidden lg:block"} fixed inset-x-0 bottom-0 z-30 lg:static`}
      >
        <div className="frame p-6 shadow-[0_-12px_40px_#000a] lg:sticky lg:top-6 lg:shadow-none">
          {selected ? (
            <ItemDetails key={selected.slug} item={selected} onClose={() => setSelectedSlug(null)} />
          ) : (
            <>
              <h2 className="text-3xl">Pick an item</h2>
              <p className="mt-2 text-mute">Its effect, tier and expansion show up here.</p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 font-label text-base text-mute">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function ItemDetails({ item, onClose }: { item: Item; onClose: () => void }) {
  const { name, color } = rarities[item.rarity];
  const facts = [
    ["Tier", name],
    ["Type", item.categories.map((c) => categories[c]).join(", ") || "Not confirmed yet"],
    ["Content", expansions[item.expansion].name],
    ...(item.cooldown ? [["Cooldown", `${item.cooldown} s`]] : []),
  ];
  return (
    <div style={{ "--tier": color } as React.CSSProperties}>
      <button
        aria-label="Close item details"
        onClick={onClose}
        className="absolute top-2 right-2 z-10 grid size-11 place-items-center text-mute hover:text-ink"
      >
        <X aria-hidden className="size-5" />
      </button>
      <div className="flex items-center gap-4 pr-10 lg:block lg:pr-0">
        <span className="tile w-16 shrink-0 lg:w-32">
          <ItemArt item={item} />
        </span>
        <h2 className="text-3xl lg:mt-4" style={{ color }}>
          {item.name}
        </h2>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="font-label text-base text-mute">{term}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {item.description && (
        <div className="mt-4 border-t border-line pt-4">
          <ItemDescription item={item} className="line-clamp-4 lg:line-clamp-none" />
        </div>
      )}
      <Link href={`/items/${item.slug}`} className="btn mt-5 w-full">
        {item.stats.length ? "Stacking and details" : "Full page"}
      </Link>
    </div>
  );
}
