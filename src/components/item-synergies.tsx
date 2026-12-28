import { type SynergyLink, synergiesOf } from "@/lib/synergies";
import type { Item } from "@/lib/types";
import { SynergyItems } from "./synergy-items";

/**
 * What helps an item, what it helps and what gets in its way. Each item links to its page,
 * or calls onPick when there is one.
 */
export function ItemSynergies({
  item,
  items,
  onPick,
}: {
  item: Item;
  items: Item[];
  onPick?: (slug: string) => void;
}) {
  const { helpedBy, helps, hurtBy, hurts, unsure } = synergiesOf(item.slug);
  const sections: [string, SynergyLink[]][] = [
    [`Makes ${item.name} better`, helpedBy],
    [`${item.name} makes these better`, helps],
    [`Works against ${item.name}`, hurtBy],
    [`${item.name} works against these`, hurts],
  ];
  const filled = sections.filter(([, links]) => links.length > 0);
  if (!filled.length && !unsure.length) {
    return <p className="text-mute">We haven&apos;t listed any synergies for {item.name} yet.</p>;
  }

  /** Only what the list shows, so a page doesn't send every item's full data. */
  const withItems = (others: SynergyLink["others"]) =>
    others.flatMap(({ slug, note }) => {
      const found = items.find((i) => i.slug === slug);
      if (!found) return [];
      const { name, image, rarity } = found;
      return [{ item: { slug, name, image, rarity }, note }];
    });

  return (
    <div className="@container space-y-14">
      {filled.map(([title, links]) => (
        <section key={title}>
          <h3 className="mb-6 text-3xl">{title}</h3>
          <div className="space-y-9">
            {links.map(({ synergy, others }) => (
              <div
                key={synergy.id}
                className="grid gap-x-10 gap-y-3 @4xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]"
              >
                <div>
                  <h4 className="font-label text-xl font-medium">{synergy.name}</h4>
                  <p className="mt-0.5 max-w-prose text-mute">{synergy.why}</p>
                </div>
                <SynergyItems key={item.slug} entries={withItems(others)} onPick={onPick} />
              </div>
            ))}
          </div>
        </section>
      ))}
      {unsure.length > 0 && (
        <section className="bg-panel p-5 sm:p-6">
          <h3 className="text-3xl">Could be wrong</h3>
          <p className="mt-2 mb-3 max-w-prose text-mute">
            We think these go together, but we couldn&apos;t confirm it.
          </p>
          <SynergyItems key={item.slug} entries={withItems(unsure)} onPick={onPick} />
        </section>
      )}
    </div>
  );
}
