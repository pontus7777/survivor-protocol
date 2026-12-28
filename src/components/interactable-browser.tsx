"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { fold } from "@/lib/fold";
import { type DifficultyId, expansionIds, expansions, rarities } from "@/lib/game";
import {
  type Chances,
  type Interactable,
  interactableGroupIds,
  interactableGroups,
  type Payment,
  paymentIds,
  payments,
} from "@/lib/interactable-groups";
import { difficultyCoefficient, gold, goldPrice, goldReward, shrineOfChanceTries } from "@/lib/prices";
import type { ExpansionId, Item, RarityId } from "@/lib/types";
import { ExpansionLabel } from "./expansion-legend";
import { fallbackIcon as Box, interactableIcons } from "./interactable-icons";
import { ItemArt } from "./item-art";
import { ItemBar, type Section } from "./item-bar";
import { PriceCalculator } from "./price-calculator";
import { WikiLink } from "./wiki-link";

type ShownItem = Pick<Item, "slug" | "name" | "image" | "rarity">;

export function InteractableBrowser({
  interactables,
  notes,
  items,
  stageNames,
  doubted,
}: {
  interactables: Omit<Interactable, "how">[];
  /** The explanation of each one, by id. Made on the server, which knows every page they can link to. */
  notes: Record<string, React.ReactNode>;
  items: ShownItem[];
  stageNames: Record<string, string>;
  /** Ids with an entry under "Could be wrong". */
  doubted: string[];
}) {
  const [difficulty, setDifficulty] = useState<DifficultyId>("rainstorm");
  const [players, setPlayers] = useState(1);
  const [pace, setPace] = useState(5);
  const [stage, setStage] = useState(1);
  const [query, setQuery] = useState("");
  const [pay, setPay] = useState<Payment | null>(null);
  const [owned, setOwned] = useState<ExpansionId[]>(expansionIds);
  /** The card that the address points to. */
  const [linked, setLinked] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const coefficientAt = (n: number) =>
    difficultyCoefficient({ difficulty, players, stagesCompleted: n - 1, minutes: (n - 1) * pace });
  const coefficient = coefficientAt(stage);

  const itemsBySlug = useMemo(() => new Map(items.map((i) => [i.slug, i])), [items]);
  const needle = fold(query.trim());
  const shown = interactables.filter(
    (i) =>
      (!pay || i.pay === pay) &&
      owned.includes(i.expansion) &&
      [i.name, i.what, ...(i.aliases ?? []), ...(i.items ?? []).map((slug) => itemsBySlug.get(slug)?.name ?? "")].some(
        (text) => fold(text).includes(needle),
      ),
  );
  const groups = interactableGroupIds
    .map((id) => ({ id, entries: shown.filter((i) => i.group === id) }))
    .filter((g) => g.entries.length > 0);
  const sections: Section[] = groups.map(({ id }) => ({ id, label: interactableGroups[id].name }));
  const reset = () => {
    setQuery("");
    setPay(null);
    setOwned(expansionIds);
  };

  // The site search links to one card, so open and mark it. Next changes the address without a
  // hashchange event, which only the Navigation API reports.
  useEffect(() => {
    const open = () => {
      const id = window.location.hash.slice(1);
      setLinked(id);
      const details = document.getElementById(id)?.querySelector("details");
      if (details) details.open = true;
    };
    open();
    const { navigation } = window as { navigation?: EventTarget };
    navigation?.addEventListener("currententrychange", open);
    window.addEventListener("hashchange", open);
    return () => {
      navigation?.removeEventListener("currententrychange", open);
      window.removeEventListener("hashchange", open);
    };
  }, []);

  const filters = (
    <>
      <div role="group" aria-label="Paid with">
        <p className="mb-1.5 font-label text-base text-mute">Paid with</p>
        <div className="flex flex-wrap gap-1.5">
          {paymentIds.map((id) => (
            <button key={id} className="chip" aria-pressed={pay === id} onClick={() => setPay(pay === id ? null : id)}>
              {payments[id]}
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
    </>
  );

  return (
    <>
      <PriceCalculator
        difficulty={difficulty}
        onDifficulty={setDifficulty}
        players={players}
        onPlayers={setPlayers}
        pace={pace}
        onPace={setPace}
        stage={stage}
        onStage={setStage}
        coefficientAt={coefficientAt}
      />

      <div className="mt-12">
        <ItemBar
          bar={bar}
          list={list}
          sections={sections}
          query={query}
          onQuery={setQuery}
          filterCount={Number(!!pay) + Number(owned.length < expansionIds.length)}
          resultCount={shown.length}
          filters={filters}
          noun="interactable"
          placeholder="Search by name, effect or item"
        />
        <div ref={list} className="pt-4">
          <p role="status" className="text-mute">
            Showing {shown.length} of {interactables.length}, with prices for stage {stage}
          </p>
          {shown.length === 0 && (
            <div className="frame mt-4 p-8">
              <p className="mb-4 text-lg">Nothing matches these filters.</p>
              <button className="btn" onClick={reset}>
                Clear filters
              </button>
            </div>
          )}
          {groups.map(({ id, entries }) => (
            <section key={id} data-jump={id} tabIndex={-1} className="mt-6 mb-12 outline-none">
              <h2 className="text-4xl text-ember">{interactableGroups[id].name}</h2>
              <p className="mt-1.5 mb-4 text-mute">{interactableGroups[id].why}</p>
              {/* Cards in a row are equally tall until one is opened. */}
              <ul className="grid gap-3 has-[details[open]]:items-start md:grid-cols-2 xl:grid-cols-3">
                {entries.map((i) => (
                  <Card
                    key={i.id}
                    entry={i}
                    notes={notes[i.id]}
                    items={(i.items ?? []).flatMap((slug) => itemsBySlug.get(slug) ?? [])}
                    stageNames={stageNames}
                    coefficient={coefficient}
                    doubted={doubted.includes(i.id)}
                    linked={i.id === linked}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

function Card({
  entry: { id, name, wiki, icon, image, rarity, expansion, gold: prices, cost, gives, pay, what, chances, table, stages, from },
  notes,
  items,
  stageNames,
  coefficient,
  doubted,
  linked,
}: {
  entry: Omit<Interactable, "how">;
  notes: React.ReactNode;
  items: ShownItem[];
  stageNames: Record<string, string>;
  coefficient: number;
  doubted: boolean;
  linked: boolean;
}) {
  const Icon = interactableIcons[icon] ?? Box;
  const color = rarity ? rarities[rarity].color : expansions[expansion].color;
  const hasMore = notes || table || stages || items.length > 0;
  return (
    <li
      id={id}
      className={`flex scroll-mt-32 flex-col p-4 sm:p-5 ${linked ? "bg-raised" : "bg-panel"}`}
      style={{ "--tier": color } as React.CSSProperties}
    >
      <div className="flex items-start gap-4">
        <span className="tile w-14 shrink-0">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" loading="lazy" className="size-[88%] object-contain" />
          ) : (
            <Icon aria-hidden className="size-7" strokeWidth={1.5} />
          )}
        </span>
        <div className="min-w-0">
          <h3 className="text-2xl">{name}</h3>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3 font-label text-lg leading-tight">
            {prices?.map(({ base, label }) => (
              <span key={base}>
                {label && <span className="text-mute">{label} </span>}
                <span className="font-medium text-[#f2d53c]">{gold(goldPrice(base, coefficient))}</span>
              </span>
            ))}
            {cost && <span className="font-medium">{cost}</span>}
            {!prices && !cost && pay === "free" && <span className="font-medium">Free</span>}
            {gives && (
              <span className="text-mute">
                pays <span className="font-medium text-[#f2d53c]">{gold(goldReward(gives, coefficient))}</span>
              </span>
            )}
          </p>
          {(rarity || expansion !== "base" || from) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 font-label text-base text-mute">
              {rarity && <span style={{ color }}>{rarities[rarity].name}</span>}
              {expansion !== "base" && <ExpansionLabel id={expansion} short />}
              {from && <span>From {from}</span>}
            </p>
          )}
        </div>
        <WikiLink name={name} page={wiki} />
      </div>
      <p className="mt-3">{what}</p>
      {chances?.map((c, i) => (
        <ChanceBar key={i} chances={c} />
      ))}
      {doubted && (
        <a href="#could-be-wrong" className="mt-2 self-start text-ember underline underline-offset-4">
          We&apos;re not sure about one detail
        </a>
      )}
      {hasMore && (
        <details className="group mt-auto pt-2">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-label text-lg text-mute hover:text-ink">
            <span className="group-open:hidden">More about it</span>
            <span className="hidden group-open:inline">Less</span>
          </summary>
          {id === "shrine-of-chance" && prices && <Tries firstPrice={goldPrice(prices[0].base, coefficient)} />}
          {table && <Table {...table} />}
          {notes}
          {items.length > 0 && (
            <ul aria-label="Items that go with it" className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
              {items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/items/${item.slug}`}
                    prefetch={false}
                    className="flex min-h-11 items-center gap-2 font-label text-base leading-tight hover:text-ember"
                    style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}
                  >
                    <span className="tile w-10 shrink-0">
                      <ItemArt item={item} />
                    </span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {stages && (
            <p className="mt-3 text-mute">
              <span className="text-ink">
                {stages.length === 1 ? "Found on" : `Can appear on ${stages.length} stages:`}
              </span>{" "}
              {stages.map((slug, i) => (
                <span key={slug}>
                  {i > 0 && ", "}
                  <Link href={`/environments/${slug}`} prefetch={false} className="hover:text-ember">
                    {stageNames[slug]}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </details>
      )}
    </li>
  );
}

const otherColors: Record<string, string> = { nothing: "#5b606c", pearl: "#cfd6e6" };

function ChanceBar({ chances: { title, odds, separate } }: { chances: Chances }) {
  const named = odds.map(({ what, label, percent }) => {
    const rarity = rarities[what as RarityId] as (typeof rarities)[RarityId] | undefined;
    return {
      name: label ?? rarity?.name ?? "Nothing",
      color: rarity?.color ?? otherColors[what],
      percent,
    };
  });
  return (
    <div className="mt-3">
      {title && <p className="mb-1 font-label text-base text-mute">{title}</p>}
      {!separate && (
        <div aria-hidden className="mb-1.5 flex h-2.5 gap-0.5">
          {named.map((o) => (
            <span key={o.name} className="min-w-0.5" style={{ flexGrow: o.percent, flexBasis: 0, background: o.color }} />
          ))}
        </div>
      )}
      <ul className={separate ? "space-y-0.5" : "flex flex-wrap gap-x-4 gap-y-0.5"}>
        {named.map((o) => (
          <li
            key={o.name}
            className={`flex items-baseline gap-1.5 font-label text-base leading-snug ${separate ? "justify-between" : ""}`}
          >
            {o.color && <span aria-hidden className="size-2.5 shrink-0" style={{ background: o.color }} />}
            <span className="text-mute">{o.name}</span>
            <span className="font-medium">{o.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Tries = ({ firstPrice }: { firstPrice: number }) => (
  <Table
    head={["Try", "Price", "Total spent", "Won by now"]}
    rows={shrineOfChanceTries(firstPrice).map(({ price, total, won }, i) => [
      String(i + 1),
      gold(price),
      gold(total),
      `${Math.round(won * 100)}%`,
    ])}
  />
);

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <table className="mt-3 w-full font-label text-base leading-snug">
    <thead>
      <tr className="text-left text-mute">
        {head.map((h) => (
          <th key={h} scope="col" className="py-1 pr-3 font-normal first:pl-2">
            {h}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row[0]} className="odd:bg-raised/60">
          {row.map((cell, i) => (
            <td key={i} className="py-1 pr-3 first:pl-2">
              {cell}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
