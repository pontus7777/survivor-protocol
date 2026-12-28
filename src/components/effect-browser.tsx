"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import {
  type EffectGroup,
  type EffectKind,
  effectKindIds,
  effectKinds,
  type EffectSection,
  effectDoubts,
  type StatusEffect,
} from "@/lib/effects";
import { expansionIds, expansions, rarities } from "@/lib/game";
import type { ExpansionId, Item } from "@/lib/types";
import { ExpansionLabel } from "./expansion-legend";
import { ItemArt } from "./item-art";
import { fold } from "./item-browser";

export type EffectItem = Pick<Item, "slug" | "name" | "image" | "rarity">;

/** The monster page for each "from" text that starts with a monster's name. */
type MonsterLinks = Record<string, { name: string; slug: string }>;

export function EffectBrowser({
  sections,
  items,
  monsters,
}: {
  sections: EffectSection[];
  items: EffectItem[];
  monsters: MonsterLinks;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<EffectKind | null>(null);
  const [owned, setOwned] = useState<ExpansionId[]>(expansionIds);

  const itemsOf = (e: StatusEffect) => e.items?.flatMap((slug) => items.find((i) => i.slug === slug) ?? []) ?? [];
  const needle = fold(query.trim());
  const matches = (e: StatusEffect, g: EffectGroup) =>
    (!kind || e.kind === kind) &&
    owned.includes(e.expansion) &&
    [
      e.name,
      e.what,
      ...(g.survivor ? [g.name] : []),
      ...(e.from ?? []),
      ...e.icons.map((i) => i.label ?? ""),
      ...itemsOf(e).map((i) => i.name),
    ].some((text) => fold(text).includes(needle));

  const shown = sections
    .map((s) => ({
      ...s,
      groups: s.groups
        .map((g) => ({ ...g, effects: g.effects.filter((e) => matches(e, g)) }))
        .filter((g) => g.effects.length),
    }))
    .filter((s) => s.groups.length);
  const count = (list: EffectSection[]) => list.flatMap((s) => s.groups.flatMap((g) => g.effects)).length;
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
          aria-label="Search status effects"
          placeholder="Search by effect, survivor, item or enemy"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-13 w-full border border-line bg-panel px-4 text-lg placeholder:text-mute"
        />
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div role="group" aria-label="Kind">
            <p className="mb-1.5 font-label text-base text-mute">Kind</p>
            <div className="flex flex-wrap gap-1.5">
              {effectKindIds.map((id) => (
                <button
                  key={id}
                  className="chip"
                  style={{ "--chip": effectKinds[id].color } as React.CSSProperties}
                  aria-pressed={kind === id}
                  onClick={() => setKind(kind === id ? null : id)}
                >
                  {effectKinds[id].name}s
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

      <p role="status" className="mt-6 mb-6 text-mute">
        Showing {count(shown)} of {count(sections)}
      </p>

      {shown.length === 0 ? (
        <div className="frame p-8">
          <p className="mb-4 text-lg">No effects match these filters.</p>
          <button className="btn" onClick={reset}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[200px_minmax(0,1fr)]">
          <details className="frame p-4 lg:hidden">
            <summary className="cursor-pointer font-label text-lg">Jump to a survivor or group</summary>
            <GroupIndex sections={shown} />
          </details>
          <div className="sticky top-6 hidden max-h-[calc(100vh-3rem)] overflow-y-auto lg:block">
            <GroupIndex sections={shown} />
          </div>
          <div className="min-w-0 space-y-20">
            {shown.map((s) => (
              <section key={s.id} aria-labelledby={s.id}>
                <div className="bg-raised px-5 py-6 sm:px-6">
                  <h2 id={s.id} className="scroll-mt-10 text-5xl text-ember">
                    {s.name}
                  </h2>
                  <p className="mt-2 max-w-prose">{s.why}</p>
                </div>
                {s.groups.map((g) => (
                  <Group key={g.id} group={g} itemsOf={itemsOf} monsters={monsters} />
                ))}
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function GroupIndex({ sections }: { sections: EffectSection[] }) {
  return (
    <nav aria-label="Effect groups" className="space-y-4 pt-3 lg:pt-0">
      {sections.map((s) => (
        <div key={s.id}>
          <a href={`#${s.id}`} className="font-display text-xl hover:text-ember">
            {s.name}
          </a>
          <ul className="mt-1 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
            {s.groups.map((g) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  className="flex min-h-11 items-center font-label text-lg leading-tight text-mute hover:text-ink lg:min-h-7 lg:text-base"
                >
                  {g.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <a href="#could-be-wrong" className="block font-display text-xl hover:text-ember">
        Could be wrong
      </a>
    </nav>
  );
}

function Group({
  group,
  itemsOf,
  monsters,
}: {
  group: EffectGroup;
  itemsOf: (e: StatusEffect) => EffectItem[];
  monsters: MonsterLinks;
}) {
  const { id, name, why, survivor, effects } = group;
  return (
    <div id={id} className="mt-12 scroll-mt-4">
      {/* Stays on screen while its effects scroll by, so you always know whose they are. */}
      <div className="sticky top-0 z-10 flex min-h-16 items-center gap-3 bg-coal py-2">
        {survivor && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/survivors/${survivor}.webp`} alt="" loading="lazy" className="size-12 object-contain" />
        )}
        <h3 className="text-3xl">
          {survivor ? (
            <Link href={`/survivors/${survivor}`} prefetch={false} className="hover:text-ember">
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <p className="ml-auto shrink-0 font-label text-base text-mute">
          {effects.length} {effects.length === 1 ? "effect" : "effects"}
        </p>
      </div>
      {why && <p className="mb-4 max-w-prose text-mute">{why}</p>}
      <ul className="grid gap-3 xl:grid-cols-2">
        {effects.map((e) => (
          <Effect key={e.id} effect={e} items={itemsOf(e)} monsters={monsters} />
        ))}
      </ul>
    </div>
  );
}

function Effect({
  effect,
  items,
  monsters,
}: {
  effect: StatusEffect;
  items: EffectItem[];
  monsters: MonsterLinks;
}) {
  const { id, name, kind, icons, what, how, stacks, lasts, from, expansion } = effect;
  const { name: kindName, color } = effectKinds[kind];
  return (
    <li
      id={id}
      className="grid scroll-mt-20 grid-cols-[56px_minmax(0,1fr)] content-start gap-x-4 bg-panel p-4 target:bg-raised sm:p-5"
      style={{ "--tier": color } as React.CSSProperties}
    >
      <EffectIcon image={icons[0].image} className="w-14" />
      <div>
        <h4 className="font-display text-2xl leading-none">{name}</h4>
        <p className="mt-1.5 flex flex-wrap gap-x-3 font-label text-base text-mute">
          <span className="font-medium" style={{ color }}>
            {kindName}
          </span>
          {stacks && <span>Stacks</span>}
          {lasts && <span>{lasts}</span>}
          {expansion !== "base" && <ExpansionLabel id={expansion} short />}
        </p>
        {icons.length > 1 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {icons.map((i) => (
              <li key={i.image} className="flex items-center gap-2 font-label text-base text-mute">
                <EffectIcon image={i.image} className="w-8" />
                {i.label}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2.5 font-medium">{what}</p>
        <p className="mt-1.5 text-ink/80">{how}</p>
        {effectDoubts.some((d) => d.effect === id) && (
          <a href="#could-be-wrong" className="mt-2 inline-block text-ember underline underline-offset-4">
            We&apos;re not sure about one detail
          </a>
        )}
        {(from || items.length > 0) && (
          <div className="mt-3">
            <h5 className="sr-only">Comes from</h5>
            {from && (
              <p className="font-label text-base leading-snug">
                {from.map((text, i) => (
                  <Fragment key={text}>
                    {i > 0 && " · "}
                    <Source text={text} monster={monsters[text]} />
                  </Fragment>
                ))}
              </p>
            )}
            {items.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {items.map((i) => (
                  <li key={i.slug} style={{ "--tier": rarities[i.rarity].color } as React.CSSProperties}>
                    <Link
                      href={`/items/${i.slug}`}
                      prefetch={false}
                      className="flex min-h-10 items-center gap-2 font-label text-base hover:text-ember"
                    >
                      <span className="tile w-10">
                        <ItemArt item={i} />
                      </span>
                      {i.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function Source({ text, monster }: { text: string; monster?: { name: string; slug: string } }) {
  if (!monster) return text;
  return (
    <>
      <Link
        href={`/monsters/${monster.slug}`}
        prefetch={false}
        className="underline decoration-mute underline-offset-4 hover:text-ember"
      >
        {monster.name}
      </Link>
      {text.slice(monster.name.length)}
    </>
  );
}

function EffectIcon({ image, className }: { image: string; className: string }) {
  return (
    <span
      className={`grid aspect-square shrink-0 place-items-center self-start border ${className}`}
      style={{
        borderColor: "color-mix(in srgb, var(--tier) 45%, var(--color-coal))",
        background: "color-mix(in srgb, var(--tier) 12%, #3a3e47)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="lazy" decoding="async" className="size-[80%] object-contain" />
    </span>
  );
}
