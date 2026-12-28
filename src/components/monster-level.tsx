"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import type { CombatStats } from "@/lib/types";

const Level = createContext<[number, (level: number) => void]>([1, () => {}]);
const VoidTeam = createContext(false);

/** Everything inside shows its numbers for the same monster level. */
export function LevelProvider({ voidTeam, children }: { voidTeam: boolean; children: React.ReactNode }) {
  return (
    <Level value={useState(1)}>
      <VoidTeam value={voidTeam}>{children}</VoidTeam>
    </Level>
  );
}

/*
 * The Eclipse level is remembered, so it stays the same from one monster to the next.
 * The variable keeps it working when the browser blocks storage.
 */
const storageKey = "eclipse";
let picked: number | null = null;
const listeners = new Set<() => void>();

function readEclipse() {
  if (picked === null) {
    let saved = 0;
    try {
      saved = Number(localStorage.getItem(storageKey));
    } catch {}
    picked = Number.isInteger(saved) && saved >= 0 && saved <= 8 ? saved : 0;
  }
  return picked;
}

function setEclipse(level: number) {
  picked = level;
  try {
    localStorage.setItem(storageKey, String(level));
  } catch {}
  listeners.forEach((update) => update());
}

function subscribe(update: () => void) {
  listeners.add(update);
  return () => {
    listeners.delete(update);
  };
}

const useEclipse = () => useSyncExternalStore(subscribe, readEclipse, () => 0);

/** Whether this monster gets the bonus that starts at an Eclipse level. */
function useEclipseBonus(from: number) {
  const eclipse = useEclipse();
  const voidTeam = useContext(VoidTeam);
  return eclipse >= from && !voidTeam;
}

/** What each level adds, from 1 to 8. Higher levels keep everything below them. */
const eclipseRules = [
  "You start every stage at half health.",
  "The teleporter zone is half as wide.",
  "You take double fall damage, and it can kill you.",
  "Monsters move 40% faster.",
  "You heal half as much.",
  "Monsters drop 20% less gold.",
  "Monster cooldowns are halved. Attacks with a long windup speed up less.",
  "Damage lowers your maximum health until the next stage. Losing half your health in one hit takes 17% off.",
];
const fasterFrom = 4;
const shorterCooldownsFrom = 7;

export function EclipsePicker() {
  const eclipse = useEclipse();
  const voidTeam = useContext(VoidTeam);
  return (
    <div role="group" aria-label="Eclipse level">
      <p className="mb-1.5 font-label text-lg">Eclipse level</p>
      <div className="flex flex-wrap gap-1.5">
        {["", ...eclipseRules].map((_, n) => (
          <button key={n} className="chip" aria-pressed={n === eclipse} onClick={() => setEclipse(n)}>
            {n || "Off"}
          </button>
        ))}
      </div>
      {eclipse > 0 && (
        <>
          <ol className="mt-3 grid gap-x-6 gap-y-1.5 leading-snug sm:grid-cols-2">
            {eclipseRules.slice(0, eclipse).map((rule, i) => (
              <li key={rule} className="flex gap-2.5">
                <span className="font-display text-lg leading-snug text-(--tier)">{i + 1}</span>
                <span>
                  {rule}
                  {voidTeam && (i + 1 === fasterFrom || i + 1 === shorterCooldownsFrom) && " Not this one, it fights for the void."}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-mute">Monster health and damage stay the same as on Monsoon.</p>
        </>
      )}
    </div>
  );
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
  const faster = useEclipseBonus(fasterFrom);
  const speed = Math.round(stats.speed * (faster ? 1.4 : 1) * 10) / 10;
  const facts = [
    ["Health", show(grow(stats.health, stats.healthPerLevel, level))],
    ["Base damage", show(grow(stats.damage, stats.damagePerLevel, level))],
    ["Speed", stats.speed >= 0.1 ? `${speed} m/s` : "Doesn't move"],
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

/** How long until a monster can repeat an attack, at the chosen Eclipse level. */
export function Cooldown({ seconds }: { seconds: number }) {
  const halved = useEclipseBonus(shorterCooldownsFrom);
  const now = halved ? seconds / 2 : seconds;
  return (
    <span className="text-ink">
      {now} {now === 1 ? "second" : "seconds"}
    </span>
  );
}
