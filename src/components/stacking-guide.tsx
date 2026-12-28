import { stackTypes } from "@/lib/stacking";
import { worthwhile } from "@/lib/stack-value";

/** Explains the stacking types that item pages name, and how we decide when to stop. */
export function StackingGuide() {
  return (
    <>
      <section id="how-items-stack" className="mt-16 scroll-mt-6">
        <h2 className="text-4xl">How items stack</h2>
        <p className="mt-2 max-w-prose text-mute">
          Each item page says which of these the item follows. Some items follow more than one.
        </p>
        <dl className="mt-5 grid gap-x-10 gap-y-7 md:grid-cols-2">
          {Object.entries(stackTypes)
            .filter(([, t]) => t.formula)
            .map(([id, t]) => (
              <div key={id}>
                <dt className="font-display text-2xl">{t.name}</dt>
                <dd>{t.plain}</dd>
                <dd className="text-mute">Formula: {t.formula}</dd>
              </div>
            ))}
        </dl>
      </section>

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
    </>
  );
}
