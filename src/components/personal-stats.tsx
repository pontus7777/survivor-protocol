"use client";

import Link from "next/link";
import { useState } from "react";
import { forgetRuns, useSavedRuns } from "@/lib/saved-runs";
import { difficultyGroup, isCounted, personalStats, winRate, type DifficultyGroup, type SavedRun } from "@/lib/stats";
import type { ExpansionId, MonsterLinks } from "@/lib/types";
import type { RunItemInfo, RunSurvivorInfo } from "./run-details";
import { RunUploader } from "./run-uploader";
import { DifficultyFilter, TopItems, TopKillers } from "./stats-lists";
import { SurvivorArt } from "./survivor-art";

interface Info {
  items: (RunItemInfo & { expansion: ExpansionId })[];
  survivors: RunSurvivorInfo[];
  monsters: MonsterLinks;
}

/** Adding runs and the stats made from them. The uploader keeps its place in the tree, so it keeps its files. */
export function PersonalStats(info: Info) {
  const saved = useSavedRuns();
  const has = !!saved?.length;
  return (
    <div className={has ? "grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]" : ""}>
      {has && <Stats runs={saved} {...info} />}
      <aside key="add" className={has ? "min-w-0 space-y-6" : "max-w-3xl space-y-6"}>
        {has && <h2 className="text-3xl">Add newer runs</h2>}
        <RunUploader {...info} compact />
        <div className="space-y-3 text-mute">
          <p>
            Your files are read in this browser and your stats are kept here, without an account. Nothing is sent unless
            you press Upload.
          </p>
          <p>
            The game only keeps about 30 runs. Add your files now and then, and runs it has deleted stay in your stats.{" "}
            <Link href="/runs" className="text-ink underline underline-offset-4">
              Where the files are
            </Link>
          </p>
          {has && (
            <details>
              <summary className="flex min-h-11 w-fit cursor-pointer items-center hover:text-ink">
                Remove my stats from this browser
              </summary>
              <p>Runs you have uploaded stay on the site.</p>
              <button className="chip mt-2" onClick={forgetRuns}>
                Remove {saved.length} {saved.length === 1 ? "run" : "runs"}
              </button>
            </details>
          )}
        </div>
      </aside>
    </div>
  );
}

function Stats({ runs, items, survivors, monsters }: Info & { runs: SavedRun[] }) {
  const [difficulty, setDifficulty] = useState<DifficultyGroup | null>(null);
  const [profile, setProfile] = useState<string | null>(null);

  // Files from a friend or a second game profile are kept apart. The one with most runs comes first.
  const profiles = [...new Set(runs.map((r) => r.uploader_key))]
    .map((key) => [key, runs.filter((r) => r.uploader_key === key)] as const)
    .sort((a, b) => b[1].length - a[1].length);
  const own = (profiles.find(([key]) => key === profile) ?? profiles[0])[1];
  const counted = own.filter(isCounted);
  const available = new Set(counted.map((r) => difficultyGroup(r.difficulty)));
  const group = difficulty && available.has(difficulty) ? difficulty : null;
  const shown = counted.filter((r) => !group || difficultyGroup(r.difficulty) === group);
  const stats = personalStats(shown, survivors, monsters);
  const skipped = own.length - counted.length;
  const hours = Math.floor(stats.seconds / 3600);

  const facts = [
    ["Runs", shown.length],
    ["Win rate", winRate(stats)],
    ["Wins", stats.wins],
    ["Losses", stats.losses],
    ["Obliterated", stats.obliterated],
    ["Deaths", stats.deaths],
    ["Time played", `${hours ? `${hours} h ` : ""}${Math.floor((stats.seconds % 3600) / 60)} min`],
  ];

  return (
    <div className="min-w-0 space-y-12">
      <section>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <DifficultyFilter value={group} onChange={setDifficulty} available={available} />
          {profiles.length > 1 && (
            <div role="group" aria-label="Game profile" className="flex flex-wrap gap-1.5">
              {profiles.map(([key, list], n) => (
                <button key={key} className="chip" aria-pressed={list === own} onClick={() => setProfile(key)}>
                  Profile {n + 1} ({list.length})
                </button>
              ))}
            </div>
          )}
        </div>
        <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4 border-y border-line py-5">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="font-label text-base text-mute">{term}</dt>
              <dd className="font-display text-3xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-mute">
          Win rate is wins out of wins and losses. Obliterating counts as neither.
          {skipped > 0 && ` ${skipped} Simulacrum or Prismatic Trials ${skipped === 1 ? "run is" : "runs are"} left out.`}
        </p>
      </section>

      {shown.length > 0 && (
        <>
          <section>
            <h2 className="mb-3 text-3xl">Your survivors</h2>
            <ul className="divide-y divide-line border-y border-line">
              {stats.survivors.map((s) => {
                const survivor = survivors.find((i) => i.slug === s.slug);
                return (
                  <li key={s.slug} className="flex items-center gap-4 py-2.5">
                    {survivor && <SurvivorArt survivor={survivor} className="size-12 shrink-0" />}
                    <div className="min-w-0 grow">
                      <Link href={`/survivors/${s.slug}`} className="text-lg font-medium hover:text-ember">
                        {survivor?.name ?? s.slug}
                      </Link>
                      <p className="text-mute">
                        {s.runs} {s.runs === 1 ? "run" : "runs"}, {s.wins} won, {s.losses} lost
                        {s.obliterated > 0 && `, ${s.obliterated} obliterated`}. Most stages cleared: {s.mostStages}
                      </p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block font-display text-3xl tabular-nums">{winRate(s)}</span>
                      <span className="font-label text-base text-mute">win rate</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
          <section>
            <h2 className="mb-3 text-3xl">What kills you most</h2>
            <TopKillers
              killers={stats.killers.map((k) =>
                k.name === "Themselves" ? { ...k, name: "Yourself", tip: "Usually from your own abilities or items." } : k,
              )}
            />
          </section>
          <section>
            <h2 className="mb-3 text-3xl">Your most picked items</h2>
            <TopItems counts={stats.items} items={items} />
          </section>
        </>
      )}
    </div>
  );
}
