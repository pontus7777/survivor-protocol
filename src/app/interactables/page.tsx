import type { Metadata } from "next";
import { EnvironmentText } from "@/components/environment-text";
import { ExpansionLabel } from "@/components/expansion-legend";
import { InteractableBrowser } from "@/components/interactable-browser";
import { PageTitle } from "@/components/page-title";
import { Spoiler } from "@/components/spoiler";
import { WikiLink } from "@/components/wiki-link";
import { getItems } from "@/lib/data";
import { environments } from "@/lib/environments";
import { wikiUrl } from "@/lib/game";
import { interactableDoubts, interactables, portals } from "@/lib/interactables";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Interactables: Chest Prices, Odds and Shrines",
  description:
    "What every chest, shrine, printer, drone and portal in Risk of Rain 2 (RoR2) does, its item chances, and how its price grows during a run.",
};

const rules = [
  ["Prices lock when you arrive", "A stage's prices don't change while you're on it. Take your time once you're there, but it makes the next stage dearer."],
  ["Every stage adds a jump", "Each stage you finish makes the run 15% harder at once, and prices go up about 19%."],
  ["Harder modes charge more", "Time counts half as much on Drizzle and one and a half times as much on Monsoon and Eclipse."],
  ["More players, higher prices", "Two players start at 39% higher prices, four at more than double. Each extra player adds half a stage's worth of things to open."],
  ["Gold falls behind", "Monsters and Barrels pay more over time too, but prices grow faster. Fast stages buy more than slow ones."],
  ["Odds lean toward bigger pools", "The game puts every possible item in one draw. A rarity with more items comes up a little more, so a Large Chest is nearer 82% uncommon than 80%."],
];

const secrets = [
  "The Compound Generator on [[Sky Meadow]] takes a code and opens an Artifact Portal to [[Bulwark's Ambry]]. The codes are on the stage's own page.",
  "The Artifact Reliquary in [[Bulwark's Ambry]] holds the artifact. You hurt it with the keys that monsters drop.",
  "The Obelisk in [[A Moment, Fractured]] ends the run for 5 Lunar Coins. With [[Beads of Fealty]] it leads to [[A Moment, Whole]] instead.",
  "The Shrine of Rebirth on [[Prime Meridian]] keeps one item for a later run and ends this one.",
];

export default async function InteractablesPage() {
  const used = new Set(interactables.flatMap((i) => i.items ?? []));
  const items = (await getItems())
    .filter((i) => used.has(i.slug))
    .map(({ slug, name, image, rarity }) => ({ slug, name, image, rarity }));
  const notes = Object.fromEntries(
    interactables
      .filter((i) => i.how.length)
      .map((i) => [
        i.id,
        <ul key={i.id} className="mt-3 list-disc space-y-1.5 pl-5 text-ink/85 marker:text-ember">
          {i.how.map((text) => (
            <li key={text}>
              <EnvironmentText text={text} />
            </li>
          ))}
        </ul>,
      ]),
  );
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Interactables">
        Every chest, shrine, printer and drone in Risk of Rain 2: what it does, what it costs and the odds of what you get.
      </PageTitle>

      <InteractableBrowser
        interactables={interactables.map((i) => ({ ...i, how: undefined }))}
        notes={notes}
        items={items}
        stageNames={Object.fromEntries(environments.map((e) => [e.slug, e.name]))}
        doubted={interactableDoubts.map((d) => d.id)}
      />

      <section aria-labelledby="rules" className="mt-4">
        <h2 id="rules" className="mb-4 text-4xl text-ember">
          How prices and odds work
        </h2>
        <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map(([rule, why]) => (
            <div key={rule}>
              <dt className="font-label text-xl font-medium">{rule}</dt>
              <dd className="mt-1 text-mute">{why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="portals" className="mt-16">
        <h2 id="portals" className="text-4xl text-ember">
          Portals
        </h2>
        <p className="mt-1.5 mb-4 text-mute">Where each one goes and how to open it.</p>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {portals.map((p) => (
            <li key={p.name} className="flex gap-4 bg-panel p-4 sm:p-5">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" loading="lazy" className="mt-1 h-14 w-9 shrink-0 rounded-[50%] object-cover" />
              ) : (
                <span
                  aria-hidden
                  className="mt-1 h-14 w-9 shrink-0 rounded-[50%] border-3"
                  style={{ borderColor: p.color, background: `radial-gradient(${p.color}66, transparent 75%)` }}
                />
              )}
              <div>
                <h3 className="flex flex-wrap items-center gap-x-3 text-2xl">
                  {p.name}
                  {p.expansion !== "base" && (
                    <span className="text-base">
                      <ExpansionLabel id={p.expansion} short />
                    </span>
                  )}
                </h3>
                <p className="mt-1 font-medium">
                  To <EnvironmentText text={p.to.replace(/^A /, "a ")} />
                </p>
                <p className="mt-1 text-ink/80">
                  <EnvironmentText text={p.how} />
                </p>
              </div>
              <WikiLink name={p.name} page={p.wiki} />
            </li>
          ))}
        </ul>
        <div className="mt-5">
          <Spoiler label="secret interactables">
            <ul className="max-w-prose list-disc space-y-2 pl-5 marker:text-ember">
              {secrets.map((text) => (
                <li key={text}>
                  <EnvironmentText text={text} />
                </li>
              ))}
            </ul>
          </Spoiler>
        </div>
      </section>

      <section aria-labelledby="could-be-wrong" className="mt-16">
        <h2 id="could-be-wrong" className="scroll-mt-10 text-4xl text-ember">
          Could be wrong
        </h2>
        <p className="mt-1.5 mb-4 max-w-prose text-mute">
          The wiki disagrees with itself about these details, and we haven&apos;t tested them in the game.
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {interactableDoubts.map((d) => (
            <li key={d.id} className="bg-panel p-4 sm:p-5">
              <a href={`#${d.id}`} className="font-label text-base text-mute hover:text-ember">
                {interactables.find((i) => i.id === d.id)?.name}
              </a>
              <h3 className="font-label text-xl leading-snug font-medium">{d.question}</h3>
              <p className="mt-1 text-ink/80">{d.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-10 text-mute">
        Prices, odds and stages from the{" "}
        <a className="text-ink underline underline-offset-4" href={wikiUrl("Interactables")}>
          Risk of Rain 2 Wiki
        </a>
        .
      </p>
    </div>
  );
}
