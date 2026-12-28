"use client";

import Link from "next/link";
import { useState } from "react";
import { decided, enough, minRuns, minUploaders, winRate, type CommunityStats, type DifficultyGroup } from "@/lib/stats";
import type { RunSurvivorInfo } from "./run-details";
import { DifficultyFilter } from "./stats-lists";
import { SurvivorArt } from "./survivor-art";

/** Survivors by win rate. Those with too few runs are listed below without a place or a rate. */
export function CommunitySurvivors({ rows, survivors }: { rows: CommunityStats["survivors"]; survivors: RunSurvivorInfo[] }) {
  const [difficulty, setDifficulty] = useState<DifficultyGroup | null>(null);
  const known = rows.flatMap((row) => {
    const survivor = survivors.find((s) => s.slug === row.survivor_slug);
    return row.difficulty === difficulty && decided(row) && survivor ? [{ ...row, survivor }] : [];
  });
  const ranked = known
    .filter((r) => enough(decided(r), r.uploaders))
    .sort((a, b) => b.wins / decided(b) - a.wins / decided(a) || decided(b) - decided(a));
  const waiting = known.filter((r) => !ranked.includes(r)).sort((a, b) => decided(b) - decided(a));

  return (
    <>
      <DifficultyFilter value={difficulty} onChange={setDifficulty} available={new Set(rows.map((r) => r.difficulty))} />
      {ranked.length > 0 ? (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {ranked.map((r, n) => (
            <li key={r.survivor_slug} className="flex items-center gap-4 py-2.5">
              <span className="w-8 shrink-0 text-right font-display text-3xl text-ember tabular-nums">{n + 1}</span>
              <SurvivorArt survivor={r.survivor} className="size-12 shrink-0" />
              <div className="min-w-0 grow">
                <Link href={`/survivors/${r.survivor_slug}`} className="text-lg font-medium hover:text-ember">
                  {r.survivor.name}
                </Link>
                <p className="text-mute">
                  {decided(r)} runs from {r.uploaders} players
                </p>
              </div>
              <span className="shrink-0 font-display text-3xl tabular-nums">{winRate(r)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="frame mt-4 p-5 text-lg">
          Too few runs to rank anyone here yet. A survivor gets a place after {minRuns} runs that ended in a win or loss, from at least{" "}
          {minUploaders} players.
        </p>
      )}
      {waiting.length > 0 && (
        <>
          <h3 className="mt-6 mb-3 text-2xl">Needs more runs</h3>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {waiting.map((r) => (
              <li key={r.survivor_slug} className="flex items-center gap-3">
                <SurvivorArt survivor={r.survivor} className="size-11 shrink-0" />
                <div>
                  <Link href={`/survivors/${r.survivor_slug}`} className="text-lg font-medium hover:text-ember">
                    {r.survivor.name}
                  </Link>
                  <p className="text-mute">
                    {decided(r)} {decided(r) === 1 ? "run" : "runs"} from {r.uploaders}{" "}
                    {r.uploaders === 1 ? "player" : "players"}, {r.wins} won
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
