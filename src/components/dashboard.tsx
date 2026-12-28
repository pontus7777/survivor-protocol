import Link from "next/link";
import { expansionIds, expansions, rarities, rarityIds } from "@/lib/game";
import type { Item, Survivor } from "@/lib/types";
import { ExpansionLabel, ExpansionLegend } from "./expansion-legend";
import { SurvivorArt } from "./survivor-art";
import { TeleporterScene } from "./teleporter-scene";

const waiting = [
  ["Recent runs", "Wins and losses as players send them in."],
  ["Featured builds", "Full item lists from runs that made it out."],
  ["Popular items", "What people actually pick up, by survivor and difficulty."],
  ["Meta highlights", "Rankings from real runs, always with their sample size."],
];

export function Dashboard({ items, survivors }: { items: Item[]; survivors: Survivor[] }) {
  const most = Math.max(...rarityIds.map((id) => items.filter((i) => i.rarity === id).length));
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <TeleporterScene className="absolute inset-0 -z-10 size-full" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-coal/90 via-coal/50 to-transparent md:bg-linear-to-r md:from-coal/90 md:via-coal/40" />
        <div className="mx-auto flex min-h-[520px] max-w-7xl flex-col justify-end px-4 pt-48 pb-10 sm:px-6 md:justify-center md:py-16">
          <h1 className="max-w-xl text-5xl sm:text-7xl">Know what to pick before the timer turns red</h1>
          <p className="mt-4 max-w-md text-lg">
            Look up any item or survivor in Risk of Rain 2, including all four expansions.
          </p>
          <form action="/items" className="mt-7 flex max-w-lg">
            <input
              type="search"
              name="q"
              aria-label="Search items"
              placeholder={`Search ${items.length} items`}
              className="h-12 min-w-0 grow border border-mute bg-coal px-4 text-lg placeholder:text-mute"
            />
            <button className="btn">Search</button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6">
        <section>
          <h2 className="mb-5 text-4xl">Choose your survivor</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2 lg:grid-cols-11">
            {survivors.map((s) => (
                <li key={s.slug} style={{ "--tier": expansions[s.expansion].color } as React.CSSProperties}>
                  <Link href={`/survivors/${s.slug}`} className="tile content-center gap-2 border-(--tier)/70!">
                    <SurvivorArt survivor={s} className="size-14" />
                    <span className="font-label text-base leading-none text-ink">{s.name}</span>
                  </Link>
                </li>
            ))}
          </ul>
          <ExpansionLegend className="mt-4 text-lg" />
        </section>

        <section className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <h2 className="mb-5 text-4xl">Items by rarity</h2>
            <ul>
              {rarityIds.map((id) => {
                const count = items.filter((i) => i.rarity === id).length;
                const { name, color } = rarities[id];
                return (
                  <li key={id}>
                    <Link
                      href={`/items?rarity=${id}`}
                      className="group grid min-h-10 grid-cols-[8.5rem_minmax(0,1fr)_2rem] items-center gap-3 hover:bg-panel"
                    >
                      <span className="font-label text-lg" style={{ color }}>
                        {name}
                      </span>
                      <span aria-hidden>
                        <span
                          className="block h-4 opacity-85 group-hover:opacity-100"
                          style={{ width: `${(count / most) * 100}%`, background: color }}
                        />
                      </span>
                      <span className="text-right font-display text-xl">{count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h2 className="mb-5 text-4xl">What&apos;s covered</h2>
            <ul className="frame divide-y divide-line px-6 py-2">
              {expansionIds.map((id) => (
                <li key={id} className="py-3.5">
                  <p className="text-lg">
                    <ExpansionLabel id={id} />
                  </p>
                  <p className="text-mute">
                    {items.filter((i) => i.expansion === id).length} items,{" "}
                    {survivors.filter((s) => s.expansion === id).length} survivors. Released{" "}
                    {expansions[id].released}.
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-4xl">No runs yet</h2>
          <p className="mt-2 mb-5 max-w-2xl text-lg text-mute">
            Run submissions aren&apos;t open. Once they are, this is where the numbers appear.
          </p>
          <dl className="grid gap-x-12 border-t border-line md:grid-cols-2">
            {waiting.map(([term, text]) => (
              <div key={term} className="border-b border-line py-4">
                <dt className="font-display text-2xl">{term}</dt>
                <dd className="mt-1 text-mute">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
