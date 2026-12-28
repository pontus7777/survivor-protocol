import Link from "next/link";
import { formatValue } from "@/lib/stacking";
import type { StackValue } from "@/lib/stack-value";

/** The answer in a few words, such as "Stop at 5 copies". */
export function stopLabel(stop: StackValue["stop"]) {
  if (stop === null) return "No need to stop";
  if (stop === 0) return "Don't take any";
  return `Stop at ${stop === 1 ? "1 copy" : `${stop} copies`}`;
}

/** Says when to stop taking more copies, why, and whether that is a game limit or our opinion. */
export function StackVerdict({ value, note }: { value: StackValue | null; note?: string | null }) {
  if (!value && !note) return null;
  const gain = value?.gain;
  return (
    <div className="border border-line bg-coal p-4">
      <h3 className="text-2xl">{value ? stopLabel(value.stop) : "When to stop"}</h3>
      {value && (
        <p className="mt-1.5 max-w-prose">
          {gain &&
            `Say your ${gain.to} is 100 without this item. With ${value.stop === 1 ? "1 copy" : `${value.stop} copies`}, it's ${formatValue(gain.total)}. `}
          {value.why}
        </p>
      )}
      {value?.cap && value.cap !== value.stop && (
        <p className="mt-1.5 max-w-prose">Copies past {value.cap} do nothing at all.</p>
      )}
      {note && note !== value?.why && <p className="mt-1.5 max-w-prose text-mute">{note}</p>}
      {value && (
        <p className="mt-1.5 max-w-prose text-mute">
          {value.source === "limit" ? (
            "This is a limit in the game."
          ) : (
            <>
              This is our opinion, not a game limit.{" "}
              <Link href="/mechanics#when-to-stop" className="text-ink underline underline-offset-4 hover:text-ember">
                How we decide
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
