import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { PersonalStats } from "@/components/personal-stats";
import { RunTabs } from "@/components/run-tabs";
import { getItems, getSurvivors } from "@/lib/data";
import { monsterLinks } from "@/lib/monsters";

export const metadata: Metadata = {
  title: "Your Risk of Rain 2 Stats",
  description:
    "See your own Risk of Rain 2 (RoR2) stats from the run reports on your PC: win rate per survivor, most picked items and what kills you most. No mod or account needed.",
};

export default async function StatsPage() {
  const [items, survivors] = await Promise.all([getItems(), getSurvivors()]);
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <RunTabs current="/runs/stats" />
      <PageTitle title="Your stats">
        Add the run reports Risk of Rain 2 saves on your PC to see your win rate per survivor, your most picked items and
        what kills you most.
      </PageTitle>
      <PersonalStats
        monsters={monsterLinks}
        items={items.map(({ slug, name, rarity, expansion, image }) => ({ slug, name, rarity, expansion, image }))}
        survivors={survivors.map(({ slug, name, expansion, image }) => ({ slug, name, expansion, image }))}
      />
    </div>
  );
}
