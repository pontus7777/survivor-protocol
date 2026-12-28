"use client";

import Link from "next/link";
import { useMemo } from "react";
import { rarities } from "@/lib/game";
import { itemPriority, type Ranked, tierIds, tiers } from "@/lib/item-priority";
import { formatValue } from "@/lib/stacking";
import type { Item, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";

type Named = Pick<Survivor, "slug" | "name">;
type Place = Ranked & { place: number };

const usePriority = (survivor: Named, items: Item[]) =>
  useMemo(() => {
    const { items: ranked, equipment, unranked } = itemPriority(survivor, items);
    const placed = (list: Ranked[]): Place[] => list.map((r, i) => ({ ...r, place: i + 1 }));
    return { items: placed(ranked), equipment: placed(equipment), unranked };
  }, [survivor, items]);

/** Every item for one survivor, best first. Items keep their number when a search hides others. */
export function PriorityList({
  survivor,
  items,
  shown,
  selected,
  onSelect,
}: {
  survivor: Named;
  /** The items to rank: all that can drop for this visitor. */
  items: Item[];
  /** The ones that match the search and filters. */
  shown: Item[];
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  const priority = usePriority(survivor, items);
  const visible = new Set(shown.map((i) => i.slug));
  const grid = (list: { item: Item; place?: number; copies?: number | null }[]) => (
    <ol className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-x-2 gap-y-4">
      {list.map(({ item, place, copies }) => (
        <li key={item.slug} style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}>
          <Link
            href={`/items/${item.slug}`}
            prefetch={false}
            className="group block w-full text-center"
            aria-current={item.slug === selected || undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              onSelect(item.slug);
            }}
          >
            <span className="tile relative group-aria-[current]:shadow-[0_0_0_2px_var(--tier)]">
              <ItemArt item={item} />
              {place && (
                <span className="absolute top-0 left-0 bg-coal/85 px-1.5 font-display text-lg leading-tight text-ink">
                  {place}
                </span>
              )}
              {copies && (
                <span className="absolute right-0 bottom-0 bg-ember px-1.5 font-label text-base leading-tight font-medium text-coal">
                  <span className="sr-only">Get about </span>×{copies}
                </span>
              )}
            </span>
            <span className="mt-1.5 block font-label text-base leading-tight text-mute group-hover:text-ink group-aria-[current]:text-ink">
              {item.name}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
  const byTier = (list: Place[]) =>
    tierIds.map((tier) => {
      const inTier = list.filter((r) => r.tier === tier && visible.has(r.item.slug));
      return (
        inTier.length > 0 && (
          <section key={tier} className="mt-6 bg-panel p-4 sm:p-5">
            <h4 className="mb-4 flex items-baseline gap-3 font-display text-2xl">
              {tiers[tier].name}
              <span className="font-label text-lg text-mute">{inTier.length}</span>
            </h4>
            {grid(inTier)}
          </section>
        )
      );
    });
  const unranked = priority.unranked
    .map((group) => ({ ...group, items: group.items.filter((i) => visible.has(i.slug)) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="mt-6">
      <h2 className="text-4xl">Item priority for {survivor.name}</h2>
      <p className="mt-2 max-w-prose text-mute">
        Number 1 is what to take first. The orange number is about how many copies to
        get. Items without one don&apos;t have a count yet. Press an item to see why.
      </p>
      <details className="mt-2 max-w-prose">
        <summary className="inline-flex min-h-10 cursor-pointer items-center underline underline-offset-4 hover:text-ember">
          How the order is calculated
        </summary>
        <p className="mt-1">
          Every item starts with points for how strong one copy is. It gains or loses points for how well it fits what{" "}
          {survivor.name} does, such as hitting often or fighting up close, and gains more when it works with the top
          picks. Void items lose points when they replace a top pick. The first items are{" "}
          <Link href={`/survivors/${survivor.slug}#best-items`} prefetch={false} className="underline underline-offset-4 hover:text-ember">
            our picks for {survivor.name}
          </Link>
          , in the same order.
        </p>
        <p className="mt-3 text-mute">
          The points are our own estimates. They aren&apos;t based on win rates, so items close to each other could
          just as well swap places.
        </p>
      </details>

      {priority.items.some((r) => visible.has(r.item.slug)) && (
        <>
          <h3 className="mt-8 text-3xl">Items</h3>
          {byTier(priority.items)}
        </>
      )}
      {priority.equipment.some((r) => visible.has(r.item.slug)) && (
        <>
          <h3 className="mt-10 text-3xl">Equipment</h3>
          <p className="mt-1 text-mute">Ranked by itself, because it has its own slot.</p>
          {byTier(priority.equipment)}
        </>
      )}
      {unranked.length > 0 && (
        <>
          <h3 className="mt-10 text-3xl">Not ranked</h3>
          {unranked.map((group) => (
            <section key={group.why} className="mt-5">
              <p className="mb-3 max-w-prose text-mute">{group.why}</p>
              {grid(group.items.map((item) => ({ item })))}
            </section>
          ))}
        </>
      )}
    </div>
  );
}

/** Where one item stands for a survivor, and why. */
export function PriorityReason({ survivor, item, items }: { survivor: Named; item: Item; items: Item[] }) {
  const { items: ranked, equipment, unranked } = usePriority(survivor, items);
  const found = [ranked, equipment].flatMap((list) => {
    const place = list.find((r) => r.item.slug === item.slug);
    return place ? [{ ...place, of: list.length }] : [];
  })[0];
  const reasons = found?.reasons ?? unranked.filter((g) => g.items.includes(item)).map((g) => g.why);
  return (
    <div className="mt-4">
      <p className="font-label text-lg">
        {found ? (
          <>
            {tiers[found.tier].name}
            <span className="text-mute">
              , number {found.place} of {found.of} for {survivor.name}
            </span>
          </>
        ) : (
          "Not ranked"
        )}
      </p>
      {reasons.map((reason) => (
        <p key={reason} className="mt-2">
          {reason}
        </p>
      ))}
      {found?.copies && <Copies copies={found.copies} value={found.value} />}
    </div>
  );
}

function Copies({ copies, value }: Pick<Ranked, "value"> & { copies: number }) {
  const gain = value?.gain;
  return (
    <div className="mt-4">
      <p className="font-label text-lg">
        Get about {copies}
        <span className="text-mute">, {value ? "calculated" : "our suggestion"}</span>
      </p>
      {gain && (
        <p className="mt-1">
          The first copy gives +{formatValue(gain.first, "%")} {gain.to}
          {copies > 1 && `, and copy ${copies} gives +${formatValue(gain.last, "%")}`}.
        </p>
      )}
      {value && <p className="mt-1">{value.why}</p>}
    </div>
  );
}
