"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import { rarities } from "@/lib/game";
import { hasCurve } from "@/lib/stacking";
import { stackValue } from "@/lib/stack-value";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";
import { ItemDescription } from "./item-description";
import { ItemPicker } from "./item-picker";
import { ItemSynergies } from "./item-synergies";
import { StackCalculator } from "./stack-calculator";

/** The chosen item lives in the address, so a choice can be linked to and the back button works. */
export function StackLab({ items }: { items: Item[] }) {
  return <Lab items={items} slug={useSearchParams().get("item")} />;
}

/** Pick any item, try different counts and see what goes with it. */
export function Lab({ items, slug }: { items: Item[]; slug: string | null }) {
  const result = useRef<HTMLDivElement>(null);
  const item = items.find((i) => i.slug === slug) ?? items[0];
  const { name: tier, color } = rarities[item.rarity];

  const pick = (next: string) => window.history.replaceState(null, "", `?item=${next}`);
  const follow = (next: string) => {
    window.history.pushState(null, "", `?item=${next}`);
    result.current?.scrollIntoView({ block: "start" });
    result.current?.focus({ preventScroll: true });
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <ItemPicker items={items} value={item.slug} onChange={pick} />
      <div
        ref={result}
        tabIndex={-1}
        className="frame scroll-mt-4 p-5 outline-none sm:p-8"
        style={{ "--tier": color } as React.CSSProperties}
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <span className="tile w-20 shrink-0 sm:w-24">
            <ItemArt item={item} eager />
          </span>
          <div className="min-w-0">
            <h2 className="text-3xl sm:text-4xl" style={{ color }}>
              {item.name}
            </h2>
            <p className="mt-1 flex flex-wrap gap-x-4 text-mute">
              {tier}
              <a href="#synergies" className="text-ink underline underline-offset-4 hover:text-ember">
                See synergies
              </a>
              <Link href={`/items/${item.slug}`} className="text-ink underline underline-offset-4 hover:text-ember">
                Open item page
              </Link>
            </p>
          </div>
        </div>
        <ItemDescription item={item} className="mt-4 max-w-prose" />
        {(item.stats.some(hasCurve) || stackValue(item) || item.softCap) && (
          <div className="mt-6 border-t border-line pt-6">
            <StackCalculator item={item} />
          </div>
        )}
        <div id="synergies" className="mt-10 scroll-mt-6">
          <ItemSynergies key={item.slug} item={item} items={items} onPick={follow} />
        </div>
      </div>
    </div>
  );
}
