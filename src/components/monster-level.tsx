"use client";

import { createContext, useContext, useState } from "react";
import type { CombatStats } from "@/lib/types";

const Level = createContext<[number, (level: number) => void]>([1, () => {}]);

/** Everything inside shows its numbers for the same monster level. */
export function LevelProvider({ children }: { children: React.ReactNode }) {
  return <Level value={useState(1)}>{children}</Level>;
}

const grow = (base: number, perLevel: number, level: number) => base + perLevel * (level - 1);
const show = (n: number) => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString("en-US");

export function LevelSlider() {
  const [level, setLevel] = useContext(Level);
  return (
    <label className="block max-w-md">
      <span className="flex items-baseline justify-between font-label text-lg">
        Monster level
        <output className="font-display text-2xl text-(--tier)">{level}</output>
      </span>
      <input
        type="range"
        min={1}
        max={99}
        value={level}
        onChange={(e) => setLevel(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-(--tier)"
      />
      <span className="block text-mute">
        Monsters level up as the run goes on. The game shows their level under the difficulty bar.
      </span>
    </label>
  );
}

export function StatRow({ name, stats }: { name?: string; stats: CombatStats }) {
  const [level] = useContext(Level);
  const facts = [
    ["Health", show(grow(stats.health, stats.healthPerLevel, level))],
    ["Base damage", show(grow(stats.damage, stats.damagePerLevel, level))],
    ["Speed", stats.speed >= 0.1 ? `${stats.speed} m/s` : "Doesn't move"],
    ["Armor", String(stats.armor)],
  ];
  return (
    <div>
      {name && <h3 className="mb-1 font-label text-lg text-mute">{name}</h3>}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="font-label text-base text-mute">{term}</dt>
            <dd className="font-display text-2xl leading-none">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Damage of one hit at the chosen level, before the player's armor. */
export function HitDamage({ stats, percent }: { stats: Pick<CombatStats, "damage" | "damagePerLevel">; percent: number }) {
  const [level] = useContext(Level);
  return show((grow(stats.damage, stats.damagePerLevel, level) * percent) / 100);
}
