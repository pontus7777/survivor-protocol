import type { Metadata } from "next";
import { EffectBrowser } from "@/components/effect-browser";
import { PageTitle } from "@/components/page-title";
import { getItems } from "@/lib/data";
import { effectDoubts, effectSections } from "@/lib/effects";
import { wikiUrl } from "@/lib/game";
import { monsterInText } from "@/lib/monsters";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Status Effects: Buffs and Debuffs Explained",
  description:
    "What every buff and debuff icon in Risk of Rain 2 (RoR2) means, how it stacks, how long it lasts and how to get rid of it.",
};

const rules = [
  [
    "The number is the stack count",
    "More stacks usually mean a stronger effect. On a cooldown icon the number is the seconds left.",
  ],
  [
    "Some stacks refresh, some don't",
    "A new stack of Bleed resets the timer on all of them. Burn and Blight stacks each run out on their own.",
  ],
  [
    "Weak hits apply shorter effects",
    "Every attack has a proc coefficient. At 0.5, most debuffs last half as long and items trigger half as often.",
  ],
  [
    "Damage over time triggers nothing",
    "Burn, Bleed and the rest never set off on-hit items. Only the hit that applied them can.",
  ],
  [
    "Stun, shock and freeze are not debuffs",
    "They don't count toward Death Mark. A frozen enemy below 30% health dies at once, and most bosses can't be frozen.",
  ],
  [
    "Two items deal with debuffs",
    "Blast Shower removes the ones with a timer, and Ben's Raincoat blocks new ones. Neither helps against permanent effects or void fog.",
  ],
];

export default async function StatusEffectsPage() {
  const effects = effectSections.flatMap((s) => s.groups.flatMap((g) => g.effects));
  const used = new Set(effects.flatMap((e) => e.items ?? []));
  const items = (await getItems())
    .filter((i) => used.has(i.slug))
    .map(({ slug, name, image, rarity }) => ({ slug, name, image, rarity }));
  const monsterLinks = Object.fromEntries(
    effects.flatMap((e) =>
      (e.from ?? []).flatMap((text) => {
        const monster = monsterInText(text);
        return monster ? [[text, { name: monster.name, slug: monster.slug }]] : [];
      }),
    ),
  );
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Status effects">
        What the icons above your health bar in Risk of Rain 2 mean, and how each buff and debuff really behaves.
      </PageTitle>

      <section aria-labelledby="rules" className="mb-12">
        <h2 id="rules" className="mb-4 text-3xl">
          Six rules that explain most of it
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

      <EffectBrowser sections={effectSections} items={items} monsters={monsterLinks} />

      <section aria-labelledby="could-be-wrong" className="mt-20">
        <div className="mb-4 bg-raised px-5 py-6 sm:px-6">
          <h2 id="could-be-wrong" className="scroll-mt-10 text-5xl text-ember">
            Could be wrong
          </h2>
          <p className="mt-2 max-w-prose">
            We aren&apos;t sure about these details. The wikis disagree, or don&apos;t say, and we
            haven&apos;t tested them in the game.
          </p>
        </div>
        <ul className="space-y-3">
          {effectDoubts.map((d) => {
            const effect = effects.find((e) => e.id === d.effect);
            return (
              effect && (
                <li key={d.effect} className="grid gap-x-6 gap-y-1 bg-panel p-4 sm:p-5 md:grid-cols-[16rem_1fr]">
                  <a href={`#${effect.id}`} className="flex items-center gap-3 self-start font-display text-2xl hover:text-ember">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={effect.icons[0].image} alt="" loading="lazy" className="size-9 object-contain" />
                    {effect.name}
                  </a>
                  <div className="max-w-prose">
                    <h3 className="font-label text-xl leading-snug font-medium">{d.question}</h3>
                    <p className="mt-1 text-ink/80">{d.why}</p>
                  </div>
                </li>
              )
            );
          })}
        </ul>
      </section>

      <p className="mt-10 text-mute">
        Numbers and icons from the{" "}
        <a className="text-ink underline underline-offset-4" href={wikiUrl("Status Effects")}>
          Risk of Rain 2 Wiki
        </a>
        , checked against the{" "}
        <a className="text-ink underline underline-offset-4" href="https://riskofrain2.fandom.com/wiki/Status_Effects">
          Fandom wiki
        </a>{" "}
        where it was unclear. Many effects have no official name, so some names here are the wiki&apos;s or ours. Effects that are hidden or
        unused in the game are left out.
      </p>
    </div>
  );
}
