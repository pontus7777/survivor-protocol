import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { Lab, StackLab } from "@/components/stack-lab";
import { getItems } from "@/lib/data";
import { hasCurve, stackTypes } from "@/lib/stacking";
import { hasSynergy } from "@/lib/synergies";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Item Stacking Calculator",
  description:
    "See what each extra copy of an item gives you in Risk of Rain 2 (RoR2), how many are worth taking, and how the stacking types work.",
};

export default async function MechanicsPage() {
  const items = (await getItems()).filter((i) => i.stats.some(hasCurve) || hasSynergy(i.slug));
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Stacking calculator">
        See what one more copy of an item really gives you, when to stop taking more, and which items go well with it.
      </PageTitle>
      {items.length > 0 && (
        <Suspense fallback={<Lab items={items} slug={null} />}>
          <StackLab items={items} />
        </Suspense>
      )}
      <p className="mt-4 text-mute">
        Synergies come from how the items work in the game, according to the Risk of Rain 2 Wiki. They aren&apos;t
        based on win rates.
      </p>

      <section id="when-to-stop" className="mt-14 max-w-prose scroll-mt-6 space-y-3">
        <h2 className="text-4xl">When to stop taking more</h2>
        <p>
          Two items of the same rarity cost the same, so the question is which one helps more right now. Even an item
          that adds the same amount every time helps less and less, because you already have more to begin with.
        </p>
        <p>
          Soldier&apos;s Syringe adds 15% attack speed per copy. The first takes you from 100% to 115%, which is 15%
          better. The seventh takes you from 190% to 205%, which is only 7.9% better. At that point the first copy of
          another item usually does more for the same price.
        </p>
        <p>
          <b className="font-medium">Best value</b> is the last copy that still gives at least half of what the first
          one gave. It looks at one item at a time, and on-hit items assume an attack with 100% damage and a proc
          coefficient of 1. Survivor pages use that survivor&apos;s own attack, so the number can be different there.
        </p>
        <p>More copies are never wasted before the hard limit. They&apos;re just no longer the best deal.</p>
      </section>

      <h2 className="mt-14 mb-3 text-4xl">How items stack</h2>
      <dl className="border-t border-line">
        {Object.entries(stackTypes)
          .filter(([, t]) => t.formula)
          .map(([id, t]) => (
            <div key={id} className="grid gap-1 border-b border-line py-4 md:grid-cols-[12rem_1fr_1fr] md:gap-6">
              <dt className="font-display text-2xl">{t.name}</dt>
              <dd>{t.plain}</dd>
              <dd className="text-mute">{t.formula}</dd>
            </div>
          ))}
      </dl>
      <p className="mt-6 text-mute">Proc coefficients and damage formulas are still to come.</p>
    </div>
  );
}
