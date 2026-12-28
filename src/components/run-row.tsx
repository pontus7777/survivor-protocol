import { difficultyNames, formatTime, outcomes, teamName, type Run } from "@/lib/runs";
import type { RunSurvivorInfo } from "./run-details";
import { SurvivorArt } from "./survivor-art";

/** One line about a run, for lists. */
export function RunRow({
  run,
  survivors,
}: {
  run: Pick<Run, "outcome" | "difficulty" | "duration_seconds" | "stages_cleared"> & { players: { survivor_slug: string }[] };
  survivors: RunSurvivorInfo[];
}) {
  const { name, color } = outcomes[run.outcome];
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex shrink-0 -space-x-4">
        {run.players.slice(0, 4).map((p, n) => {
          const survivor = survivors.find((s) => s.slug === p.survivor_slug);
          return survivor && <SurvivorArt key={n} survivor={survivor} className="size-11" />;
        })}
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-medium">{teamName(run, survivors)}</span>
        <span className="block text-mute">
          <span style={{ color }}>{name}</span>, {difficultyNames[run.difficulty]}, {formatTime(run.duration_seconds)},{" "}
          {run.stages_cleared} {run.stages_cleared === 1 ? "stage" : "stages"} cleared
        </span>
      </span>
    </span>
  );
}
