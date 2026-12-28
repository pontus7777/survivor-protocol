import Link from "next/link";
import { bestItems, purposes, recommendations } from "@/lib/best-items";
import { expansions, rarities } from "@/lib/game";
import { chestPrice, type StackValue, worthwhile } from "@/lib/stack-value";
import { formatValue } from "@/lib/stacking";
import type { Item, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";
import { stopLabel } from "./stack-verdict";

/** The survivor's recommended items in order, with when to stop taking more. */
export function BestItems({ survivor, items }: { survivor: Survivor; items: Item[] }) {
  const picks = recommendations(survivor.slug, items);
  if (!picks.length) return null;
  const { attack, more, avoid, unsure = [] } = bestItems[survivor.slug];
  const topNames = picks.map((p) => p.item.name);
  const withItems = (notes: { item: string; why: string }[]): Entry[] =>
    notes.flatMap(({ item: slug, why }) => {
      const item = items.find((i) => i.slug === slug);
      return item ? [{ item, why }] : [];
    });
  /** Void items worth taking can cost you a top pick, so say which. */
  const withLosses = (entries: Entry[]) =>
    entries.map((e) => ({ ...e, replaces: e.item.corrupts.filter((name) => topNames.includes(name)) }));
  return (
    <section id="best-items" className="scroll-mt-6">
      <h2 className="text-4xl">Best items for {survivor.name}</h2>
      <p className="mt-2 max-w-prose text-mute">
        Ranked by how much they do for {survivor.name} compared with what they cost. The order is our
        recommendation. It isn&apos;t based on win rates.
      </p>
      <ol className="mt-5 border-t border-line">
        {picks.map(({ rank, item, why, value }) => (
          <li
            key={item.slug}
            className="grid grid-cols-[1.75rem_56px_minmax(0,1fr)] gap-x-3 gap-y-2 border-b border-line py-4 sm:gap-x-4 md:grid-cols-[2rem_64px_minmax(0,1fr)_17rem]"
            style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}
          >
            <span className="font-display text-3xl text-mute tabular-nums">{rank}</span>
            <Link href={`/items/${item.slug}`} prefetch={false} tabIndex={-1} aria-hidden className="tile self-start">
              <ItemArt item={item} />
            </Link>
            <div className="min-w-0">
              <h3 className="text-2xl">
                <Link href={`/items/${item.slug}`} prefetch={false} className="text-(--tier) hover:underline">
                  {item.name}
                </Link>
              </h3>
              <p className="font-label text-mute">
                {rarities[item.rarity].name}
                {item.expansion !== "base" && `, needs ${expansions[item.expansion].name}`}
              </p>
              <p className="mt-1 max-w-prose">{why}</p>
            </div>
            {value && <Amount item={item} value={value} />}
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-prose text-mute">
        Where to stop is our opinion, unless it says game limit.{" "}
        <b className="font-medium text-ink">Calculated</b> counts stop when one more copy would make you less than{" "}
        {worthwhile.common}% better for a common item, {worthwhile.uncommon}% for an uncommon and{" "}
        {worthwhile.legendary}% for a legendary, or twice that if it only works some of the time. They look at one
        item at a time and use {attack.name}
        {attack.proc !== 1 && `, with its proc coefficient of ${attack.proc},`} for on-hit items.{" "}
        <b className="font-medium text-ink">Suggested</b> counts are our own judgment. Costs are first-stage chest
        prices: $25 for a common item, $50 for an uncommon and $400 for a legendary. What a chest holds is still
        random.{" "}
        <Link href="/mechanics#when-to-stop" className="text-ink underline underline-offset-4 hover:text-ember">
          How we work out when to stop
        </Link>
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href={`/items?survivor=${survivor.slug}`} prefetch={false} className="btn">
          See all items by priority
        </Link>
        <Link href={`/planner?survivor=${survivor.slug}`} prefetch={false} className="underline underline-offset-4 hover:text-ember">
          Plan a build for {survivor.name}
        </Link>
      </div>

      <h3 className="mt-14 text-3xl">Also good</h3>
      <p className="mt-2 max-w-prose text-mute">
        Worth taking when you find them. These aren&apos;t ranked, but they suit {survivor.name} too.
      </p>
      <div className="mt-5 grid gap-x-10 gap-y-8 lg:grid-cols-3">
        {(Object.keys(purposes) as (keyof typeof purposes)[]).map((id) => (
          <div key={id}>
            <h4 className="mb-3 font-label text-xl font-medium">{purposes[id]}</h4>
            <Entries entries={withLosses(withItems(more[id]))} />
          </div>
        ))}
      </div>

      <div className="mt-12 bg-panel p-5 sm:p-6">
        <h3 className="text-3xl">Not worth it</h3>
        <p className="mt-2 mb-5 max-w-prose text-mute">
          These do little for {survivor.name} or get in the way, even if they are good on others.
        </p>
        <Entries entries={withItems(avoid)} className="md:grid-cols-2" />
      </div>

      {unsure.length > 0 && (
        <div className="mt-3 bg-panel p-5 sm:p-6">
          <h3 className="text-3xl">Could be wrong</h3>
          <p className="mt-2 mb-5 max-w-prose text-mute">We couldn&apos;t confirm how well this works.</p>
          <Entries entries={withItems(unsure)} className="md:grid-cols-2" />
        </div>
      )}
    </section>
  );
}

interface Entry {
  item: Item;
  why: string;
  /** Names of top picks this item would turn into copies of itself. */
  replaces?: string[];
}

function Entries({ entries, className = "" }: { entries: Entry[]; className?: string }) {
  return (
    <ul className={`grid gap-x-10 gap-y-4 ${className}`}>
      {entries.map(({ item, why, replaces = [] }) => (
        <li
          key={item.slug}
          className="flex gap-3"
          style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}
        >
          <Link href={`/items/${item.slug}`} prefetch={false} tabIndex={-1} aria-hidden className="tile size-12 shrink-0">
            <ItemArt item={item} />
          </Link>
          <div className="min-w-0">
            <Link href={`/items/${item.slug}`} prefetch={false} className="font-medium text-(--tier) hover:underline">
              {item.name}
            </Link>
            <p>{why}</p>
            {replaces.length > 0 && <p className="text-mute">Replaces your {replaces.join(" and ")}.</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

const sources = { limit: "Game limit", calculated: "Calculated", suggested: "Suggested" };

function Amount({ item, value }: { item: Item; value: StackValue }) {
  const { stop, gain, source, why } = value;
  const price = chestPrice[item.rarity];
  return (
    <div className="col-start-3 md:col-start-4">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-3xl leading-none">{stopLabel(stop)}</span>
        <span className="font-label text-mute">
          {sources[source]}
          {price && stop && `, about $${(price * stop).toLocaleString("en-US")}`}
        </span>
      </p>
      {gain ? (
        <p className="mt-1 text-mute">
          First copy: +{formatValue(gain.first, "%")} {gain.to}.
          {stop !== 1 && ` Copy ${stop}: +${formatValue(gain.last, "%")}.`}
        </p>
      ) : (
        why && <p className="mt-1 text-mute">{why}</p>
      )}
    </div>
  );
}
