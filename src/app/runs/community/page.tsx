import type { Metadata } from "next";
import Link from "next/link";
import { CommunitySurvivors } from "@/components/community-survivors";
import { PageTitle } from "@/components/page-title";
import { TopItems, TopKillers } from "@/components/stats-lists";
import { RunTabs } from "@/components/run-tabs";
import { getCommunityStats } from "@/lib/community-data";
import { getItems, getSurvivors } from "@/lib/data";
import { monsterLinks } from "@/lib/monsters";
import { communityItems, communityKillers, enough } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Survivor Win Rates in Risk of Rain 2",
  description:
    "Risk of Rain 2 (RoR2) survivor win rates by difficulty, most picked items and deadliest monsters, counted from runs players uploaded.",
};

export default async function CommunityStatsPage() {
  const [stats, items, survivors] = await Promise.all([getCommunityStats(), getItems(), getSurvivors()]);
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <RunTabs current="/runs/community" />
      <PageTitle title="Community stats">
        Win rates, items and causes of death from the runs players have uploaded.{" "}
        <Link href="/runs" className="text-ink underline underline-offset-4">
          Add your runs
        </Link>
      </PageTitle>
      {stats?.runs ? (
        <div className="space-y-12">
          <div className="max-w-prose space-y-2 text-lg">
            <p>
              Counted from{" "}
              <b className="font-medium">
                {stats.runs.toLocaleString("en-US")} {stats.runs === 1 ? "run" : "runs"} by{" "}
                {stats.uploaders.toLocaleString("en-US")} {stats.uploaders === 1 ? "player" : "players"}
              </b>
              .{" "}
              {!enough(stats.runs, stats.uploaders) &&
                "That is too few to say much about the game, so read these as early numbers."}
            </p>
            <p className="text-base text-mute">
              Simulacrum, Prismatic Trials and modded runs are left out. Obliterating counts as neither a win nor a loss.
              Players upload their own files and nobody checks them, so these numbers aren&apos;t proof. New runs show up
              within about an hour.
            </p>
          </div>
          <section>
            <h2 className="mb-3 text-3xl">Survivors by win rate</h2>
            <CommunitySurvivors
              rows={stats.survivors}
              survivors={survivors.map(({ slug, name, expansion, image }) => ({ slug, name, expansion, image }))}
            />
          </section>
          <section>
            <h2 className="mb-3 text-3xl">Most picked items</h2>
            <p className="mb-4 max-w-prose text-mute">
              Items from expansions come up less often, because not every run has them turned on.
            </p>
            <TopItems
              counts={communityItems(stats)}
              items={items.map(({ slug, name, rarity, image }) => ({ slug, name, rarity, image }))}
            />
          </section>
          <section>
            <h2 className="mb-3 text-3xl">What kills players most</h2>
            <TopKillers killers={communityKillers(stats, survivors, monsterLinks)} />
          </section>
        </div>
      ) : (
        <p className="frame max-w-2xl p-6 text-lg">
          {stats ? "No runs have been uploaded yet." : "Community stats can't be shown right now. Try again later."}
        </p>
      )}
    </div>
  );
}
