"use client";

import { Skull } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { rarities, rarityIds } from "@/lib/game";
import { difficultyGroupIds, difficultyGroups, type DifficultyGroup, type ItemCount, type KillerCount } from "@/lib/stats";
import type { RarityId } from "@/lib/types";
import { ItemArt } from "./item-art";
import type { RunItemInfo } from "./run-details";

export function DifficultyFilter({
  value,
  onChange,
  available,
}: {
  value: DifficultyGroup | null;
  onChange: (value: DifficultyGroup | null) => void;
  available: Set<DifficultyGroup | null>;
}) {
  return (
    <div role="group" aria-label="Difficulty" className="flex flex-wrap gap-1.5">
      {[null, ...difficultyGroupIds.filter((id) => available.has(id))].map((id) => (
        <button key={id} className="chip" aria-pressed={value === id} onClick={() => onChange(id)}>
          {id ? difficultyGroups[id] : "All difficulties"}
        </button>
      ))}
    </div>
  );
}

const shownItems = 24;

/** Most picked first, with a filter for rarity because common items always lead. */
export function TopItems({ counts, items }: { counts: ItemCount[]; items: RunItemInfo[] }) {
  const [rarity, setRarity] = useState<RarityId | null>(null);
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  const known = counts.flatMap((c) => {
    const item = bySlug.get(c.slug);
    return item ? [{ ...c, item }] : [];
  });
  const present = new Set(known.map((c) => c.item.rarity));
  // The chosen rarity can disappear when the difficulty changes.
  const chosen = rarity && present.has(rarity) ? rarity : null;
  const shown = known.filter((c) => !chosen || c.item.rarity === chosen).slice(0, shownItems);
  return (
    <>
      <div role="group" aria-label="Rarity" className="flex flex-wrap gap-1.5">
        <button className="chip" aria-pressed={!chosen} onClick={() => setRarity(null)}>
          All
        </button>
        {rarityIds
          .filter((id) => present.has(id))
          .map((id) => (
            <button
              key={id}
              className="chip"
              style={{ "--chip": rarities[id].color } as React.CSSProperties}
              aria-pressed={chosen === id}
              onClick={() => setRarity(id)}
            >
              {rarities[id].name}
            </button>
          ))}
      </div>
      <ol className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-2 gap-y-4">
        {shown.map(({ item, label }) => (
          <li key={item.slug}>
            <Link
              href={`/items/${item.slug}`}
              prefetch={false}
              className="group block text-center"
              style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}
            >
              <span className="tile">
                <ItemArt item={item} />
              </span>
              <span className="mt-1.5 block font-label text-base leading-tight group-hover:text-ember">{item.name}</span>
              <span className="block font-label text-base leading-tight text-mute">{label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}

const shownKillers = 8;

/** Only what dealt a final blow. Tips are shown when the list has them. */
export function TopKillers({ killers }: { killers: KillerCount[] }) {
  const deadly = killers.filter((k) => k.deaths > 0);
  const most = deadly[0]?.deaths ?? 0;
  if (!most) return <p className="text-lg text-mute">Nothing yet.</p>;
  return (
    <ol className="grid gap-x-8 gap-y-5 md:grid-cols-2">
      {deadly.slice(0, shownKillers).map((k) => (
        <li key={k.name} className="flex gap-4">
          <span className="grid size-14 shrink-0 place-items-center border border-line bg-coal">
            {k.page ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/monsters/${k.page.icon}.webp`} alt="" loading="lazy" className="size-12 object-contain" />
            ) : (
              <Skull aria-hidden className="size-7 text-mute" strokeWidth={1.5} />
            )}
          </span>
          <div className="min-w-0 grow">
            <div className="flex items-baseline justify-between gap-4 text-lg">
              {k.page ? (
                <Link
                  href={`/monsters/${k.page.slug}`}
                  className="font-medium underline decoration-line underline-offset-4 hover:text-ember"
                >
                  {k.name}
                </Link>
              ) : (
                <span className="font-medium">{k.name}</span>
              )}
              <span className="shrink-0 tabular-nums">
                {k.deaths} {k.deaths === 1 ? "death" : "deaths"}
              </span>
            </div>
            <div className="mt-1 h-1.5 bg-line" aria-hidden>
              <div className="h-full bg-blood" style={{ width: `${(100 * k.deaths) / most}%` }} />
            </div>
            {k.tip && <p className="mt-2 text-mute">{k.tip}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
