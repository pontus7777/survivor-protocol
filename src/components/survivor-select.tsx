"use client";

import { Box } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { armorReduction, expansionIds, expansions, statsAtLevel, wikiUrl } from "@/lib/game";
import type { Survivor } from "@/lib/types";
import { survivorIcons } from "./survivor-icons";

const round = (n: number) => String(Math.round(n * 100) / 100);

/** Next keeps visited pages alive, so a new link has to start with a fresh selection. */
export function SurvivorSelect({ survivors }: { survivors: Survivor[] }) {
  const initial = useSearchParams().get("s");
  return <Select key={initial} survivors={survivors} initial={initial} />;
}

function Select({ survivors, initial }: { survivors: Survivor[]; initial: string | null }) {
  const [slug, setSlug] = useState(initial);
  const [level, setLevel] = useState(1);
  const selected = survivors.find((s) => s.slug === slug) ?? survivors[0];
  const Icon = survivorIcons[selected.slug] ?? Box;

  const now = statsAtLevel(selected, level);
  const best = (key: "health" | "damage" | "armor") =>
    Math.max(...survivors.map((s) => statsAtLevel(s, level)[key]));
  const reduction = Math.round(armorReduction(selected.armor) * 100);
  const bars = [
    { label: "Health", value: now.health, max: best("health"), note: `+${selected.healthPerLevel} per level` },
    { label: "Damage", value: now.damage, max: best("damage"), note: `+${selected.damagePerLevel} per level` },
    { label: "Armor", value: now.armor, max: best("armor"), note: reduction ? `Blocks ${reduction}% of damage` : "No reduction" },
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-6">
        {expansionIds.map((id) => (
          <section key={id} style={{ "--tier": "#f5923a" } as React.CSSProperties}>
            <h2 className="mb-2 text-2xl">{expansions[id].name}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-2">
              {survivors
                .filter((s) => s.expansion === id)
                .map((s) => {
                  const Emblem = survivorIcons[s.slug] ?? Box;
                  return (
                    <li key={s.slug}>
                      <button
                        className="tile w-full content-center gap-1.5"
                        aria-pressed={s.slug === selected.slug}
                        onClick={() => setSlug(s.slug)}
                      >
                        <Emblem aria-hidden className="size-8" strokeWidth={1.5} />
                        <span className="font-label text-base leading-none text-ink">{s.name}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>

      <section
        aria-label={`${selected.name} stats`}
        className="frame order-first overflow-hidden p-6 sm:p-8 lg:sticky lg:top-6 lg:order-none"
      >
        <Icon aria-hidden className="absolute -top-6 -right-8 size-64 text-ember/10" strokeWidth={1} />
        <div className="relative">
          <h2 className="text-5xl sm:text-6xl">{selected.name}</h2>
          <p className="mt-1 text-lg text-ember">{selected.title}</p>

          <label className="mt-8 block">
            <span className="flex items-baseline justify-between font-label text-lg text-mute">
              Level <span className="font-display text-3xl text-ink">{level}</span>
            </span>
            <input
              type="range"
              min={1}
              max={30}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="h-11 w-full accent-ember"
            />
          </label>

          <dl className="mt-4 space-y-5">
            {bars.map((b) => (
              <div key={b.label}>
                <dt className="flex items-baseline justify-between font-label text-lg">
                  {b.label} <span className="text-base text-mute">{b.note}</span>
                </dt>
                <dd className="mt-1 flex items-center gap-4">
                  <span className="h-3 grow bg-coal" aria-hidden>
                    <span className="block h-full bg-ember" style={{ width: `${(b.value / b.max) * 100}%` }} />
                  </span>
                  <span className="w-20 text-right font-display text-3xl tabular-nums">{round(b.value)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-mute">Bars compare with the highest survivor at this level.</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
            <div>
              <dt className="font-label text-lg text-mute">Health regen</dt>
              <dd className="font-display text-3xl">{round(now.regen)} hp/s</dd>
            </div>
            <div>
              <dt className="font-label text-lg text-mute">Move speed</dt>
              <dd className="font-display text-3xl">{now.speed} m/s</dd>
            </div>
          </dl>

          <p className="mt-6 border-t border-line pt-5 text-mute">
            Item rankings and builds for {selected.name} aren&apos;t ready yet.{" "}
            <a className="text-ink underline underline-offset-4" href={wikiUrl(selected.name)}>
              See their skills on the wiki
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
