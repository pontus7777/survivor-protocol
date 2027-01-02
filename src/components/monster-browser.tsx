"use client";

import Link from "next/link";
import { useState } from "react";
import { expansionIds, expansions } from "@/lib/game";
import type { ExpansionId, MonsterKind, MonsterPage } from "@/lib/types";
import { ExpansionLegend } from "./expansion-legend";
import { fold } from "@/lib/fold";

type Entry = Pick<MonsterPage, "slug" | "name" | "aliases" | "kind" | "expansion" | "art" | "icon"> & {
  health: number | null;
};
export type KindInfo = Record<MonsterKind, { name: string; why: string }>;

export function MonsterBrowser({ monsters, kinds }: { monsters: Entry[]; kinds: KindInfo }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<MonsterKind | null>(null);
  const [owned, setOwned] = useState<ExpansionId[]>(expansionIds);
  const kindIds = Object.keys(kinds) as MonsterKind[];

  const needle = fold(query.trim());
  const shown = monsters.filter(
    (m) =>
      (!kind || m.kind === kind) &&
      owned.includes(m.expansion) &&
      [m.name, ...m.aliases].some((name) => fold(name).includes(needle)),
  );
  const reset = () => {
    setQuery("");
    setKind(null);
    setOwned(expansionIds);
  };

  return (
    <>
      <div className="space-y-4">
        <input
          type="search"
          aria-label="Search monsters"
          placeholder="Search by name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-13 w-full border border-line bg-panel px-4 text-lg placeholder:text-mute"
        />
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div role="group" aria-label="Kind">
            <p className="mb-1.5 font-label text-base text-mute">Kind</p>
            <div className="flex flex-wrap gap-1.5">
              {kindIds.map((id) => (
                <button key={id} className="chip" aria-pressed={kind === id} onClick={() => setKind(kind === id ? null : id)}>
                  {kinds[id].name}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Content you own">
            <p className="mb-1.5 font-label text-base text-mute">Content you own</p>
            <div className="flex flex-wrap gap-1.5">
              {expansionIds.map((id) => (
                <button
                  key={id}
                  className="chip"
                  aria-pressed={owned.includes(id)}
                  onClick={() => setOwned(owned.includes(id) ? owned.filter((o) => o !== id) : [...owned, id])}
                >
                  {expansions[id].name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <p role="status" className="text-mute">
          Showing {shown.length} of {monsters.length}
        </p>
        <ExpansionLegend label="Border colors" />
      </div>

      {shown.length === 0 && (
        <div className="frame mt-4 p-8">
          <p className="mb-4 text-lg">No monsters match these filters.</p>
          <button className="btn" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}

      {kindIds.map((id) => {
        const group = shown.filter((m) => m.kind === id);
        if (!group.length) return null;
        return (
          <section key={id} aria-labelledby={id} className="mt-12">
            <h2 id={id} className="scroll-mt-6 text-4xl text-ember">
              {kinds[id].name}
            </h2>
            <p className="mt-1.5 mb-5 text-mute">{kinds[id].why}</p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">
              {group.map((m) => (
                <li key={m.slug} style={{ "--tier": expansions[m.expansion].color } as React.CSSProperties}>
                  <Link
                    href={`/monsters/${m.slug}`}
                    prefetch={false}
                    className="group flex h-full flex-col border border-(--tier)/45 bg-panel hover:border-(--tier)"
                  >
                    <MonsterPicture monster={m} small className="opacity-90 group-hover:opacity-100" />
                    <span className="px-3 pt-2 font-label text-lg leading-tight font-medium text-(--tier)">{m.name}</span>
                    <span className="px-3 pb-2.5 text-mute">
                      {m.health === null ? "Can't be shot" : `${m.health.toLocaleString("en-US")} health`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

/** The logbook picture, or the icon on a plain background when there is none. */
export function MonsterPicture({
  monster: { slug, icon, art },
  alt = "",
  small,
  className = "",
}: {
  monster: Pick<MonsterPage, "slug" | "icon" | "art">;
  alt?: string;
  small?: boolean;
  className?: string;
}) {
  if (!art) {
    return (
      <span className={`grid aspect-[17/20] w-full place-items-center bg-[radial-gradient(circle_at_50%_55%,var(--color-raised),#07070c_75%)] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/monsters/${icon}.webp`} alt={alt} width={112} height={112} loading="lazy" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/monsters/art/${small ? "small/" : ""}${slug}.webp`}
      alt={alt}
      width={small ? 255 : 612}
      height={small ? 300 : 720}
      loading={small ? "lazy" : undefined}
      className={`aspect-[17/20] w-full object-cover ${className}`}
    />
  );
}
