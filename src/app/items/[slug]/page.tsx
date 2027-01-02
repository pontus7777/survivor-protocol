import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemArt } from "@/components/item-art";
import { ItemDescription } from "@/components/item-description";
import { ItemSynergies } from "@/components/item-synergies";
import { StackCalculator } from "@/components/stack-calculator";
import { StackTypes } from "@/components/stack-types";
import { StackVerdict } from "@/components/stack-verdict";
import { BreadcrumbData } from "@/components/structured-data";
import { SurvivorArt } from "@/components/survivor-art";
import { recommendedOn } from "@/lib/best-items";
import { getItem, getItems, getSurvivors } from "@/lib/data";
import { categories, expansions, rarities, wikiUrl } from "@/lib/game";
import { itemDescription, itemTitle } from "@/lib/seo";
import { stackValue } from "@/lib/stack-value";
import { formatValue, hasCurve, stackTypes, valueAt } from "@/lib/stacking";
import { hasSynergy } from "@/lib/synergies";

const samples = [1, 2, 5, 10];

export async function generateStaticParams() {
  return (await getItems()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/items/[slug]">): Promise<Metadata> {
  const item = await getItem((await params).slug);
  return item ? { title: itemTitle(item), description: itemDescription(item) } : {};
}

export default async function ItemPage({ params }: PageProps<"/items/[slug]">) {
  const { slug } = await params;
  const items = await getItems();
  const item = items.find((i) => i.slug === slug);
  if (!item) notFound();

  const { name: tier, color } = rarities[item.rarity];
  const facts = [
    ["Tier", tier],
    ["Type", item.categories.map((c) => categories[c]).join(", ")],
    ["Content", expansions[item.expansion].name],
    ["Cooldown", item.cooldown ? `${item.cooldown} s` : ""],
  ].filter(([, value]) => value);
  const hasCalculator = item.stats.some(hasCurve);
  const synergies = hasSynergy(slug);
  const survivors = await getSurvivors();
  const goodOn = recommendedOn(slug).flatMap(({ survivor: id, rank }) => {
    const survivor = survivors.find((s) => s.slug === id);
    return survivor ? [{ survivor, rank }] : [];
  });
  const replaces = items.filter((i) => item.corrupts.includes(i.name));
  const replacedBy = items.filter((i) => i.corrupts.includes(item.name));

  return (
    <article
      className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"
      style={{ "--tier": color } as React.CSSProperties}
    >
      <BreadcrumbData section="Items" href="/items" page={item.name} />
      <Link href="/items" className="inline-flex min-h-11 items-center font-label text-lg text-mute hover:text-ink">
        ← All items
      </Link>
      <header className="mt-2 grid items-center gap-6 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-10">
        <span className="tile w-36 sm:w-44">
          <ItemArt item={item} alt={`${item.name} icon from Risk of Rain 2`} eager />
        </span>
        <div>
          <h1 className="text-5xl sm:text-6xl" style={{ color }}>
            {item.name}
          </h1>
          {item.quote && <p className="mt-2 text-lg text-mute">{item.quote}</p>}
          <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt className="font-label text-base text-mute">{term}</dt>
                <dd className="text-lg font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {synergies && (
            <a
              href="#synergies"
              className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ember"
            >
              See synergies
            </a>
          )}
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section>
          <h2 className="mb-3 text-3xl">What it does</h2>
          {item.description ? (
            <ItemDescription item={item} legend className="max-w-prose text-lg" />
          ) : (
            <p className="text-lg">We don&apos;t have the effect for this one yet.</p>
          )}
          <Related label="Replaces" items={replaces} />
          <Related label="Turned into" items={replacedBy} />
        </section>

        {(item.stats.length > 0 || item.stacking || item.softCap) && (
          <section>
            <h2 className="mb-3 text-3xl">How it stacks</h2>
            <StackTypes stats={item.stats} />
            {item.stats.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="font-label text-base text-mute">
                    <tr className="border-b border-line">
                      <th className="py-2 pr-4 font-medium">Stat</th>
                      {samples.map((n) => (
                        <th key={n} className="py-2 pr-4 font-medium whitespace-nowrap">
                          {n === 1 ? "1 copy" : n}
                        </th>
                      ))}
                      <th className="py-2 font-medium">Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.stats.map((s) => (
                      <tr key={s.label} className="border-b border-line">
                        <td className="py-2.5 pr-4">{s.label}</td>
                        {hasCurve(s) ? (
                          samples.map((n) => (
                            <td key={n} className="py-2.5 pr-4 tabular-nums whitespace-nowrap">
                              {formatValue(valueAt(s.curve, n), s.unit?.startsWith("%") ? "%" : s.unit)}
                            </td>
                          ))
                        ) : (
                          <td colSpan={samples.length} className="py-2.5 pr-4">
                            {s.text}
                          </td>
                        )}
                        <td className="py-2.5 text-mute">{stackTypes[s.stack].name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {item.stacking && <p className="mt-4 max-w-prose">{item.stacking}</p>}
            {!hasCalculator && (
              <div className="mt-5">
                <StackVerdict value={stackValue(item)} note={item.softCap} />
              </div>
            )}
          </section>
        )}
      </div>

      {hasCalculator && (
        <section className="frame mt-12 p-6 sm:p-8">
          <h2 className="mb-5 text-3xl">When to stop</h2>
          <StackCalculator item={item} />
        </section>
      )}

      {goodOn.length > 0 && (
        <section className="mt-12">
          <h2 className="text-3xl">Recommended on</h2>
          <p className="mt-2 text-mute">
            The number is where {item.name} ranks among our picks for that survivor. When to stop can differ
            there.
          </p>
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-x-3 gap-y-4">
            {goodOn.map(({ survivor, rank }) => (
              <li
                key={survivor.slug}
                style={{ "--tier": expansions[survivor.expansion].color } as React.CSSProperties}
              >
                <Link
                  href={`/survivors/${survivor.slug}#best-items`}
                  prefetch={false}
                  className="group block text-center"
                >
                  <span className="tile">
                    <SurvivorArt survivor={survivor} className="size-full" />
                  </span>
                  <span className="mt-1 block font-label leading-tight group-hover:text-ember">
                    #{rank} {survivor.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {synergies && (
        <section id="synergies" className="mt-14 scroll-mt-6">
          <h2 className="text-4xl">Synergies</h2>
          <p className="mt-2 mb-8 text-mute">
            These come from how the items work in the game, not from win rates.{" "}
            <Link href="/synergies" className="text-ink underline underline-offset-4 hover:text-ember">
              See all synergies
            </Link>
          </p>
          <ItemSynergies item={item} items={items} />
        </section>
      )}

      <p className="mt-12 text-mute">
        Facts and art from the{" "}
        <a className="text-ink underline underline-offset-4" href={wikiUrl(item.name)}>
          wiki page for {item.name}
        </a>
        .
      </p>
    </article>
  );
}

function Related({ label, items }: { label: string; items: Awaited<ReturnType<typeof getItems>> }) {
  if (!items.length) return null;
  return (
    <div className="mt-6">
      <h3 className="mb-2 font-label text-lg text-mute">{label}</h3>
      <ul className="flex flex-wrap gap-3">
        {items.map((i) => (
          <li key={i.slug} style={{ "--tier": rarities[i.rarity].color } as React.CSSProperties}>
            <Link href={`/items/${i.slug}`} className="flex items-center gap-3 pr-3 hover:text-ember">
              <span className="tile w-14">
                <ItemArt item={i} />
              </span>
              {i.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
