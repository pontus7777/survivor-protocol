import type { Metadata } from "next";
import Link from "next/link";
import { ItemArt } from "@/components/item-art";
import { PageTitle } from "@/components/page-title";
import { getItems } from "@/lib/data";
import { rarities } from "@/lib/game";
import { synergies } from "@/lib/synergies";
import type { Item } from "@/lib/types";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Item Synergies",
  description:
    "Which Risk of Rain 2 (RoR2) items make each other better, which get in the way, and why. Sorted by mechanic, from critical strikes to on-kill effects.",
};

export default async function SynergiesPage() {
  const items = await getItems();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Synergies">
        Which Risk of Rain 2 items make other items better, sorted by the game mechanic that links them. Pick any item to see
        everything that goes with it.
      </PageTitle>
      <p className="mb-8 max-w-prose text-mute">
        These come from how the items work in the game, according to the Risk of Rain 2 Wiki. They aren&apos;t
        based on win rates. Each <Link href="/survivors" className="text-ink underline underline-offset-4 hover:text-ember">survivor page</Link>{" "}
        lists the items that suit that survivor.
      </p>
      {synergies.map(({ id, name, why, from, to, against }) => (
        <section key={id} id={id} className="scroll-mt-4 border-t border-line py-8">
          <h2 className="text-3xl">{name}</h2>
          <p className="mt-2 max-w-prose">{why}</p>
          <div className="mt-5 grid gap-x-10 gap-y-6 lg:grid-cols-2">
            {from && <Group title="These help" notes={from} items={items} />}
            <Group title={from ? "These get better" : "These get worse"} notes={to} items={items} />
            {against && <Group title="Works against them" notes={against} items={items} />}
          </div>
        </section>
      ))}
    </div>
  );
}

function Group({ title, notes, items }: { title: string; notes: Record<string, string>; items: Item[] }) {
  const known = Object.keys(notes).flatMap((slug) => items.find((i) => i.slug === slug) ?? []);
  if (!known.length) return null;
  return (
    <div>
      <h3 className="mb-2 font-label text-lg text-mute">{title}</h3>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-x-2 gap-y-3">
        {known.map((item) => (
          <li key={item.slug} style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}>
            <Link
              href={`/items/${item.slug}#synergies`}
              prefetch={false}
              title={notes[item.slug]}
              className="group block text-center"
            >
              <span className="tile">
                <ItemArt item={item} />
              </span>
              <span className="mt-1 block font-label leading-tight text-mute group-hover:text-ink">{item.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
