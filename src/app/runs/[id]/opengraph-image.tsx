import { notFound } from "next/navigation";
import { getSurvivors } from "@/lib/data";
import { previewImage, previewSize } from "@/lib/preview-image";
import { getRun } from "@/lib/run-data";
import { difficultyNames, formatTime, killerName, outcomes, teamName } from "@/lib/runs";

export const alt = "The run's survivor, difficulty and result";
export const size = previewSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const [run, survivors] = await Promise.all([getRun((await params).id), getSurvivors()]);
  if (!run) notFound();
  const [first] = run.players;
  const { name, color } = outcomes[run.outcome];
  const killer = run.players.length === 1 && first.killer ? ` Killed by ${killerName(first.killer, survivors)}.` : "";
  return previewImage({
    label: `Risk of Rain 2 run · ${difficultyNames[run.difficulty]}`,
    title: name,
    text: `${teamName(run, survivors)}. ${formatTime(run.duration_seconds)}, ${run.stages_cleared} ${run.stages_cleared === 1 ? "stage" : "stages"} cleared.${killer}`,
    color,
    art: survivors.find((s) => s.slug === first.survivor_slug)?.image,
  });
}
