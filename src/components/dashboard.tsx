import Link from "next/link";
import { expansionIds, expansions, rarities, rarityIds } from "@/lib/game";
import type { Item, Survivor } from "@/lib/types";
import { ExpansionLabel, ExpansionLegend } from "./expansion-legend";
import { Hero } from "./hero";
import { SurvivorArt } from "./survivor-art";

export function Dashboard({ items, survivors }: { items: Item[]; survivors: Survivor[] }) {
  const most = Math.max(...rarityIds.map((id) => items.filter((i) => i.rarity === id).length));
  return (
    <>
      <Hero itemCount={items.length} />

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6">
        <section id="survivors" className="scroll-mt-8">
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
          <h2 className="text-4xl">Add your runs</h2>
          <p className="mt-2 mb-5 max-w-2xl text-lg text-mute">
            The game saves a report of each run. Upload yours to get a page you can share, and to help build item stats
            from real runs.
          </p>
          <Link href="/runs" className="btn">
            Upload runs
          </Link>
        </section>
      </div>
    </>
  );
}
