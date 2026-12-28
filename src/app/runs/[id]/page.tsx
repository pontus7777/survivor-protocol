import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CopyLink } from "@/components/copy-link";
import { RunDetails } from "@/components/run-details";
import { getItems, getSurvivors } from "@/lib/data";
import { monsterLinks } from "@/lib/monsters";
import { getRun } from "@/lib/run-data";
import { difficultyNames, formatTime, outcomes, teamName } from "@/lib/runs";

export async function generateMetadata({ params }: PageProps<"/runs/[id]">): Promise<Metadata> {
  const [run, survivors] = await Promise.all([getRun((await params).id), getSurvivors()]);
  // Hidden from search: thousands of these would bury the item and survivor pages.
  if (!run) return { title: "Run not found", robots: { index: false } };
  return {
    title: `${teamName(run, survivors)}, ${difficultyNames[run.difficulty]} ${outcomes[run.outcome].name}`,
    description: `A Risk of Rain 2 run of ${formatTime(run.duration_seconds)} with ${run.stages_cleared} stages cleared. See the items, damage and pickup order.`,
    robots: { index: false },
  };
}

export default function RunPage({ params }: PageProps<"/runs/[id]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <Link href="/runs" className="inline-flex min-h-11 items-center font-label text-lg text-mute hover:text-ink">
        ← All runs
      </Link>
      <Suspense fallback={<p className="mt-6 text-lg text-mute">Loading the run…</p>}>
        {params.then(({ id }) => (
          <RunContent id={id} />
        ))}
      </Suspense>
    </div>
  );
}

async function RunContent({ id }: { id: string }) {
  const [run, items, survivors] = await Promise.all([getRun(id), getItems(), getSurvivors()]);
  if (!run) {
    return (
      <>
        <h1 className="mt-6 text-5xl">Run not found</h1>
        <p className="mt-3 text-lg text-mute">Check that the whole link was copied.</p>
      </>
    );
  }
  return (
    <article>
      <header className="mt-2 mb-8 flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-5xl sm:text-6xl">
          {teamName(run, survivors)}{" "}
          <span className="block text-3xl sm:text-4xl" style={{ color: outcomes[run.outcome].color }}>
            {difficultyNames[run.difficulty]} {outcomes[run.outcome].name.toLowerCase()}
          </span>
        </h1>
        <CopyLink />
      </header>
      <RunDetails run={run} items={items} survivors={survivors} monsters={monsterLinks} />
      <p className="mt-8 text-mute">
        Read from a run report a player uploaded. <Link href="/runs" className="text-ink underline underline-offset-4">Upload your own runs</Link>
      </p>
    </article>
  );
}
