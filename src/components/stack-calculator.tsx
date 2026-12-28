"use client";

import { useState } from "react";
import { type CurveStat, formatValue, hasCurve, stackTypes, valueAt } from "@/lib/stacking";
import { stackValue } from "@/lib/stack-value";
import type { Item } from "@/lib/types";
import { StackVerdict } from "./stack-verdict";

const MAX = 20;
const counts = Array.from({ length: MAX }, (_, i) => i + 1);

/**
 * When to stop taking more, and one slider for every stat that has a stacking formula.
 * Set --tier on a parent for the bar color. The count stays when the item changes, so items can be compared at the same number of copies.
 */
export function StackCalculator({ item }: { item: Item }) {
  const [copies, setCopies] = useState(5);
  const usable = item.stats.filter(hasCurve);
  const value = stackValue(item);
  if (!usable.length) return <StackVerdict value={value} note={item.softCap} />;
  return (
    <div>
      <div className="mb-6">
        <StackVerdict value={value} note={item.softCap} />
      </div>
      <label className="block max-w-md">
        <span className="flex items-baseline justify-between font-label text-lg text-mute">
          Copies <span className="font-display text-3xl text-ink">{copies}</span>
        </span>
        <input
          type="range"
          min={1}
          max={MAX}
          value={copies}
          onChange={(e) => setCopies(Number(e.target.value))}
          className="h-11 w-full accent-ember"
        />
      </label>
      <div className="mt-4 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {usable.map((stat) => (
          <StatChart key={stat.label} stat={stat} copies={copies} best={value?.stop || undefined} onPick={setCopies} />
        ))}
      </div>
    </div>
  );
}

function StatChart({
  stat,
  copies,
  best = MAX,
  onPick,
}: {
  stat: CurveStat;
  copies: number;
  /** Bars past this many copies are dimmed. */
  best?: number;
  onPick: (n: number) => void;
}) {
  const at = (n: number) => valueAt(stat.curve, n);
  const most = Math.max(...counts.map((n) => Math.abs(at(n)))) || 1;
  const next = at(copies + 1) - at(copies);
  return (
    <figure>
      <figcaption>
        <span className="font-label text-lg text-mute">{stat.label}</span>
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-4xl tabular-nums">{formatValue(at(copies), stat.unit)}</span>
          <span className="text-mute">
            {Math.abs(next) < 1e-9
              ? "One more does nothing"
              : `One more: ${next < 0 ? "−" : "+"}${formatValue(Math.abs(next), stat.unit)}`}
          </span>
        </span>
      </figcaption>
      <div className="mt-3 flex h-28 items-end border-b border-line">
        {counts.map((n) => (
          <span
            key={n}
            title={`${n}: ${formatValue(at(n), stat.unit)}`}
            onPointerEnter={(e) => e.pointerType === "mouse" && onPick(n)}
            onClick={() => onPick(n)}
            className="flex h-full grow cursor-pointer items-end px-px"
          >
            <span
              className="block w-full rounded-t-[3px]"
              style={{
                height: `${Math.max(2, (Math.abs(at(n)) / most) * 100)}%`,
                background: "var(--tier)",
                opacity: n === copies ? 1 : n <= best ? 0.5 : 0.2,
              }}
            />
          </span>
        ))}
      </div>
      <div aria-hidden className="mt-1 flex justify-between font-label text-mute">
        <span>1 copy</span>
        {best < MAX && <span>Darker bars are past where we stop</span>}
        <span>{MAX} copies</span>
      </div>
      <p className="mt-2 text-mute">
        <b className="font-medium text-ink">{stackTypes[stat.stack].name}.</b> {stackTypes[stat.stack].plain}
      </p>
    </figure>
  );
}
