"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { rarities } from "@/lib/game";
import { itemPriority, type Ranked, tierIds, tiers } from "@/lib/item-priority";
import type { Item, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";
import type { Section } from "./item-bar";
import { StackVerdict, stopLabel } from "./stack-verdict";

type Named = Pick<Survivor, "slug" | "name">;
type Place = Ranked & { place: number };

/** Tiers that start open. The rest is folded, so the list stays short. */
const openTiers = ["first", "great", "good"];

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
  filtering,
  onSections,
  selected,
  onSelect,
}: {
  survivor: Named;
  /** The items to rank: all that can drop for this visitor. */
  items: Item[];
  /** The ones that match the search and filters. */
  shown: Item[];
  /** Whether a search or filter is on. Its matches are never folded away. */
  filtering: boolean;
  /** Told which sections there are to jump to. */
  onSections: (sections: Section[]) => void;
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  const priority = usePriority(survivor, items);
  const visible = new Set(shown.map((i) => i.slug));
  const grid = (list: { item: Item; place?: number; value?: Ranked["value"] }[]) => (
    <ol className="grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-[repeat(auto-fill,minmax(76px,1fr))]">
      {list.map(({ item, place, value }) => (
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
              {value && value.stop !== 0 && (
                <span className="absolute right-0 bottom-0 bg-ember px-1.5 font-label text-base leading-tight font-medium text-coal">
                  <span className="sr-only">{stopLabel(value.stop)}</span>
                  <span aria-hidden>{value.stop === null ? "∞" : `×${value.stop}`}</span>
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
  const byTier = (ranked: Place[], jumps = false) =>
    tierIds.map((tier) => {
      const inTier = ranked.filter((r) => r.tier === tier && visible.has(r.item.slug));
      return (
        inTier.length > 0 && (
          <section
            key={tier}
            data-jump={jumps ? tier : undefined}
            tabIndex={jumps ? -1 : undefined}
            className="mt-4 bg-panel outline-none"
          >
            <details open={filtering || openTiers.includes(tier)} className="group/tier">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-3 hover:text-ember sm:px-5 [&::-webkit-details-marker]:hidden">
                <h4 className="font-display text-2xl">{tiers[tier].name}</h4>
                <span className="font-label text-lg text-mute">{inTier.length}</span>
                <ChevronDown aria-hidden className="ml-auto size-5 group-open/tier:rotate-180" />
              </summary>
              <div className="px-3 pt-1 pb-4 sm:px-5 sm:pb-5">{grid(inTier)}</div>
            </details>
          </section>
        )
      );
    });
  const unranked = priority.unranked
    .map((group) => ({ ...group, items: group.items.filter((i) => visible.has(i.slug)) }))
    .filter((group) => group.items.length > 0);

  const ids = [
    ...tierIds.filter((tier) => priority.items.some((r) => r.tier === tier && visible.has(r.item.slug))),
    ...(priority.equipment.some((r) => visible.has(r.item.slug)) ? ["equipment"] : []),
    ...(unranked.length ? ["unranked"] : []),
  ].join();
  useEffect(() => {
    const names: Record<string, string> = { equipment: "Equipment", unranked: "Not ranked" };
    onSections(
      ids.split(",").map((id) => ({ id, label: names[id] ?? tiers[id as keyof typeof tiers].name })),
    );
  }, [ids, onSections]);

  return (
    <div className="mt-2">
      <h2 className="text-4xl">Item priority for {survivor.name}</h2>
      <p className="mt-2 max-w-prose text-mute">
        Number 1 is what to take first. The orange number is how many copies to stop at, and ∞ means there&apos;s no need to stop. Press an item to see why.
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
          {byTier(priority.items, true)}
        </>
      )}
      {priority.equipment.some((r) => visible.has(r.item.slug)) && (
        <section data-jump="equipment" tabIndex={-1} className="mt-10 outline-none">
          <h3 className="text-3xl">Equipment</h3>
          <p className="mt-1 text-mute">Ranked by itself, because it has its own slot.</p>
          {byTier(priority.equipment)}
        </section>
      )}
      {unranked.length > 0 && (
        <section data-jump="unranked" tabIndex={-1} className="mt-10 outline-none">
          <details open={filtering} className="group/tier">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 hover:text-ember [&::-webkit-details-marker]:hidden">
              <h3 className="text-3xl">Not ranked</h3>
              <span className="font-label text-lg text-mute">
                {unranked.reduce((sum, group) => sum + group.items.length, 0)}
              </span>
              <ChevronDown aria-hidden className="ml-auto size-5 group-open/tier:rotate-180" />
            </summary>
            {unranked.map((group) => (
              <section key={group.why} className="mt-3 mb-5">
                <p className="mb-3 max-w-prose text-mute">{group.why}</p>
                {grid(group.items.map((item) => ({ item })))}
              </section>
            ))}
          </details>
        </section>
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
      {found?.value && (
        <div className="mt-4">
          <StackVerdict value={found.value} />
        </div>
      )}
    </div>
  );
}
