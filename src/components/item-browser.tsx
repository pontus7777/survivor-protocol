"use client";

import { X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  categories,
  categoryIds,
  expansionIds,
  expansions,
  rarities,
  rarityIds,
} from "@/lib/game";
import { fold } from "@/lib/fold";
import type { Category, ExpansionId, Item, RarityId, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";
import { ItemBar, type Section } from "./item-bar";
import { ItemDescription } from "./item-description";
import { SurvivorArt } from "./survivor-art";

// The picks and their reasons are only needed once someone chooses a survivor.
const PriorityList = dynamic(() => import("./priority-list").then((m) => m.PriorityList));
const PriorityReason = dynamic(() => import("./priority-list").then((m) => m.PriorityReason));

type PickableSurvivor = Pick<Survivor, "slug" | "name" | "image" | "expansion">;

/** Next keeps visited pages alive, so a new link has to start with fresh filters. */
export function ItemBrowser({ items, survivors }: { items: Item[]; survivors: PickableSurvivor[] }) {
  const params = useSearchParams();
  const [q, rarity] = [params.get("q"), params.get("rarity")];
  return (
    <Browser
      key={`${q} ${rarity}`}
      items={items}
      survivors={survivors}
      q={q}
      rarity={rarity}
      survivor={params.get("survivor")}
    />
  );
}

/** Also used without filters as the loading state, which is the version search engines read. */
export function Browser({
  items,
  survivors,
  q,
  rarity: initialRarity,
  survivor: survivorSlug,
}: {
  items: Item[];
  survivors: PickableSurvivor[];
  q?: string | null;
  rarity?: string | null;
  /** Whose priorities to show. Without one, items are grouped by rarity. */
  survivor?: string | null;
}) {
  const [query, setQuery] = useState(q ?? "");
  const [rarity, setRarity] = useState<RarityId | null>(
    rarityIds.find((id) => id === initialRarity) ?? null,
  );
  const [category, setCategory] = useState<Category | null>(null);
  const [owned, setOwned] = useState<ExpansionId[]>(expansionIds);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  /** The survivor list works out its own sections, because its data loads later. */
  const [prioritySections, setPrioritySections] = useState<Section[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const survivor = survivors.find((s) => s.slug === survivorSlug);
  /** The choice lives in the address, so a list can be linked to and the back button works. */
  const pickSurvivor = (slug: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (slug) params.set("survivor", slug);
    else params.delete("survivor");
    window.history.pushState(null, "", params.size ? `?${params}` : window.location.pathname);
  };

  const available = useMemo(() => items.filter((i) => owned.includes(i.expansion)), [items, owned]);
  const needle = fold(query.trim());
  const shown = available.filter(
    (i) =>
      (fold(i.name).includes(needle) || fold(i.description ?? "").includes(needle)) &&
      (!rarity || i.rarity === rarity) &&
      (!category || i.categories.includes(category)),
  );
  const filterCount = Number(!!rarity) + Number(!!category) + Number(owned.length < expansionIds.length);
  const filtering = filterCount > 0 || needle !== "";
  const groups = rarityIds
    .map((id) => ({ id, items: shown.filter((i) => i.rarity === id) }))
    .filter((g) => g.items.length > 0);
  const raritySections: Section[] = groups.map(({ id }) => ({
    id,
    label: rarities[id].name,
    color: rarities[id].color,
  }));

  // A search made halfway down shortens the list, so go back to where the results start.
  const search = [needle, rarity, category, ...owned].join();
  const lastSearch = useRef(search);
  useLayoutEffect(() => {
    if (lastSearch.current === search) return;
    lastSearch.current = search;
    if (!bar.current || !list.current) return;
    const hidden = bar.current.offsetHeight - list.current.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy({ top: -hidden, behavior: "instant" });
  }, [search]);

  const selected = items.find((i) => i.slug === selectedSlug);
  const reset = () => {
    setQuery("");
    setRarity(null);
    setCategory(null);
    setOwned(expansionIds);
  };

  const filters = (
    <>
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
    </>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div role="group" aria-label="Best items for a survivor" className="mb-6">
          <div className="mb-2 flex min-h-10 flex-wrap items-center gap-x-4">
            <h2 className="text-2xl">Best items for a survivor</h2>
            {survivor && (
              <button className="chip" onClick={() => pickSurvivor(null)}>
                Back to all items
              </button>
            )}
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {survivors.map((s) => (
              <button
                key={s.slug}
                aria-pressed={s.slug === survivor?.slug}
                onClick={() => pickSurvivor(s.slug)}
                className="group w-17 shrink-0 text-center"
                style={{ "--tier": expansions[s.expansion].color } as React.CSSProperties}
              >
                <span className="tile group-aria-pressed:shadow-[0_0_0_2px_var(--tier)]">
                  <SurvivorArt survivor={s} className="size-full" />
                </span>
                <span className="mt-1 block font-label leading-tight text-mute group-hover:text-ink group-aria-pressed:text-ink">
                  {s.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <ItemBar
          bar={bar}
          list={list}
          sections={survivor && shown.length > 0 ? prioritySections : raritySections}
          query={query}
          onQuery={setQuery}
          filterCount={filterCount}
          resultCount={shown.length}
          filters={filters}
        />

        {/* The margins keep items clear of the bar when someone tabs through them. */}
        <div ref={list} className="pt-4 [&_a]:scroll-mt-40">
          <div className="flex min-h-10 flex-wrap items-center gap-x-4">
            <p role="status" className="text-mute">
              Showing {shown.length} of {items.length}
            </p>
            {filtering && shown.length > 0 && (
              <button className="chip" onClick={reset}>
                Clear filters
              </button>
            )}
          </div>

          {shown.length === 0 && (
            <div className="frame mt-4 p-8">
              <p className="mb-4 text-lg">No items match these filters.</p>
              <button className="btn" onClick={reset}>
                Clear filters
              </button>
            </div>
          )}

          {survivor && shown.length > 0 && (
            <PriorityList
              key={survivor.slug}
              survivor={survivor}
              items={available}
              shown={shown}
              filtering={filtering}
              onSections={setPrioritySections}
              selected={selectedSlug}
              onSelect={setSelectedSlug}
            />
          )}

          {!survivor && groups.map(({ id, items: group }) => (
            <section
              key={id}
              data-jump={id}
              tabIndex={-1}
              className="mt-4 mb-8 outline-none"
              style={{ "--tier": rarities[id].color } as React.CSSProperties}
            >
              <h2 className="mb-3 flex items-baseline gap-3 text-3xl" style={{ color: rarities[id].color }}>
                {rarities[id].name}
                <span className="font-label text-lg text-mute">{group.length}</span>
              </h2>
              <ul className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-[repeat(auto-fill,minmax(76px,1fr))]">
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
          ))}
        </div>
      </div>

      <aside
        aria-live="polite"
        className={`${selected ? "" : "hidden lg:block"} fixed inset-x-0 bottom-0 z-30 lg:static`}
      >
        <div className="frame max-h-[80dvh] overflow-y-auto p-6 shadow-[0_-12px_40px_#000a] lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:shadow-none">
          {selected ? (
            <ItemDetails key={selected.slug} item={selected} onClose={() => setSelectedSlug(null)}>
              {survivor && <PriorityReason survivor={survivor} item={selected} items={available} />}
            </ItemDetails>
          ) : (
            <>
              <h2 className="text-3xl">Pick an item</h2>
              <p className="mt-2 text-mute">
                {survivor
                  ? `Its effect shows up here, and why it's where it is for ${survivor.name}.`
                  : "Its effect, tier and expansion show up here."}
              </p>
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

/** Children take the place of the facts. */
function ItemDetails({
  item,
  onClose,
  children,
}: {
  item: Item;
  onClose: () => void;
  children?: React.ReactNode;
}) {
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
      {children || (
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="font-label text-base text-mute">{term}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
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
