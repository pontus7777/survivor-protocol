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
    "See what each extra copy of an item gives you in Risk of Rain 2 (RoR2), and how linear, hyperbolic and other stacking types work.",
};

export default async function MechanicsPage() {
  const items = (await getItems()).filter((i) => i.stats.some(hasCurve) || hasSynergy(i.slug));
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Mechanics">
        See what one more copy of an item really gives you, and which items go well with it.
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
