import { stackTypes } from "@/lib/stacking";
import type { ItemStat } from "@/lib/types";

/** Names each way an item stacks, what that means and, when stats differ, which stats it goes for. */
export function StackTypes({ stats }: { stats: ItemStat[] }) {
  const all = [...new Set(stats.map((s) => s.stack))];
  // The table already marks fixed numbers, so only say "Doesn't stack" when nothing does.
  const used = all.length > 1 ? all.filter((id) => id !== "none") : all;
  if (!used.length) return null;
  return (
    <dl className="mb-5 space-y-4">
      {used.map((id) => {
        const { name, plain, formula } = stackTypes[id];
        return (
          <div key={id} className="border-l-2 border-(--tier) pl-4">
            <dt className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-2xl">{name}</span>
              {all.length > 1 && (
                <span className="font-label text-lg text-mute">
                  {stats
                    .filter((s) => s.stack === id)
                    .map((s) => s.label)
                    .join(", ")}
                </span>
              )}
            </dt>
            <dd className="max-w-prose">{plain}</dd>
            {formula && <dd className="max-w-prose text-mute">Formula: {formula}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
