import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { Lab, StackLab } from "@/components/stack-lab";
import { getItems } from "@/lib/data";
import { hasCurve, stackTypes } from "@/lib/stacking";
import { worthwhile } from "@/lib/stack-value";
import { hasSynergy } from "@/lib/synergies";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Item Stacking Calculator",
  description:
    "See what each extra copy of an item gives you in Risk of Rain 2 (RoR2), when to stop taking more, and how the stacking types work.",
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
          Even an item that adds the same amount every time helps less and less, because you already have more to
          begin with. The first Soldier&apos;s Syringe takes your attack speed from 100% to 115%, which is 15% better.
          The 15th takes it from 310% to 325%, which is only 4.8% better.
        </p>
        <p>We say stop when one more copy makes you less than this much better:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>{worthwhile.common}% for common items</li>
          <li>{worthwhile.uncommon}% for uncommon items, which cost twice as much</li>
          <li>{worthwhile.legendary}% for legendary items, which are rare and expensive</li>
        </ul>
        <p>
          Items that only work some of the time, such as Crowbar, have to give twice that. Void items count as the
          rarity they replace.
        </p>
        <p>
          <b className="font-medium">This is our opinion, not a game rule.</b> Some items can&apos;t be compared this
          way, such as extra jumps, so we chose their number ourselves and say why. If an item has a real limit in the
          game, its page says so.
        </p>
        <p>
          On-hit items assume an attack with 100% damage and a proc coefficient of 1. Survivor pages use that
          survivor&apos;s own attack, so the number can be different there.
        </p>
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
