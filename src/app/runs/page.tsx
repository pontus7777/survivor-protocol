import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { RunRow } from "@/components/run-row";
import { RunTabs } from "@/components/run-tabs";
import { RunUploader } from "@/components/run-uploader";
import { getItems, getSurvivors } from "@/lib/data";
import { monsterLinks } from "@/lib/monsters";
import { getRecentRuns } from "@/lib/run-data";

export const metadata: Metadata = {
  title: "Upload Risk of Rain 2 Runs",
  description:
    "Upload the run reports Risk of Rain 2 (RoR2) saves on your PC and get a page for each run, with items, damage and pickup order. No mod or account needed.",
};

const steps = [
  <>
    In Steam, right-click <b className="font-medium">Risk of Rain 2</b>, then choose{" "}
    <b className="font-medium">Manage</b> and <b className="font-medium">Browse local files</b>.
  </>,
  <>
    Open <b className="font-medium">Risk of Rain 2_Data</b>, then <b className="font-medium">RunReports</b>. If there is a{" "}
    <b className="font-medium">History</b> folder inside, open that too.
  </>,
  <>Select all the files and drag them onto this page.</>,
];

export default async function RunsPage() {
  const [items, survivors, recent] = await Promise.all([getItems(), getSurvivors(), getRecentRuns()]);
  const survivorInfo = survivors.map(({ slug, name, expansion, image }) => ({ slug, name, expansion, image }));
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <RunTabs current="/runs" />
      <PageTitle title="Upload your runs">
        Risk of Rain 2 saves a report of your recent runs. Drop them here and each one gets its own page to share. No
        mod, account or typing needed.
      </PageTitle>
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <RunUploader
            monsters={monsterLinks}
            items={items.map(({ slug, name, rarity, expansion, image }) => ({ slug, name, rarity, expansion, image }))}
            survivors={survivorInfo}
          />
          {recent.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-3 text-3xl">Latest runs</h2>
              <ul className="divide-y divide-line border-y border-line">
                {recent.map((run) => (
                  <li key={run.id}>
                    <Link href={`/runs/${run.id}`} className="block py-3 hover:bg-panel">
                      <RunRow run={run} survivors={survivorInfo} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="space-y-8">
          <section>
            <h2 className="mb-3 text-3xl">Where the files are</h2>
            <ol className="list-decimal space-y-3 pl-5 text-lg marker:text-ember">
              {steps.map((step, n) => (
                <li key={n}>{step}</li>
              ))}
            </ol>
            <p className="mt-3 text-mute">The game only keeps about 30 runs, so come back now and then.</p>
          </section>
          <section>
            <h2 className="mb-3 text-3xl">What gets sent</h2>
            <div className="space-y-3 text-mute">
              <p>
                Your browser reads the files, and they stay on your computer. The site gets the survivors, items, stats,
                settings and result of each run.
              </p>
              <p>
                Names stay out, including your teammates&apos;. You can choose to show your own. A code made from your
                game profile is stored but not shown, so that many runs by one player can be told apart from runs by
                many players.
              </p>
              <p>Your network address is kept for about a day to stop floods of uploads.</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
