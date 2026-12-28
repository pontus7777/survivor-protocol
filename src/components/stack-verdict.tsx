import { formatValue } from "@/lib/stacking";
import type { StackValue } from "@/lib/stack-value";

const copies = (n: number) => (n === 1 ? "1 copy" : `${n} copies`);
const percent = (n: number) => formatValue(n, "%");

/** Says how many copies are worth it, and why. */
export function StackVerdict({ value, note }: { value: StackValue | null; note?: string | null }) {
  if (!value && !note) return null;
  const gain = value?.gain;
  return (
    <div className="border border-line bg-coal p-4">
      <h3 className="text-2xl">{!value ? "When to stop" : `${value.capOnly ? "Hard limit" : "Best value"}: ${copies(value.copies)}`}</h3>
      {value && (
        <p className="mt-1.5 max-w-prose">
          {gain && value.copies > 1 && (
            <>
              The first copy gives +{percent(gain.first)} {gain.to}. Copy {value.copies} still gives +
              {percent(gain.last)}.{" "}
            </>
          )}
          {value.why}
        </p>
      )}
      {value?.cap && value.cap > value.copies && (
        <p className="mt-1.5 max-w-prose">Copies past {value.cap} do nothing at all.</p>
      )}
      {note && <p className="mt-1.5 max-w-prose text-mute">{note}</p>}
    </div>
  );
}
