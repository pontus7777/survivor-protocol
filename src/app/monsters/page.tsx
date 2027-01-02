import type { Metadata } from "next";
import { MonsterBrowser } from "@/components/monster-browser";
import { PageTitle } from "@/components/page-title";
import { monsterKinds, monsters } from "@/lib/monsters";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Monsters and Bosses: How to Beat Each One",
  description:
    "Every monster and boss in Risk of Rain 2 (RoR2), including all four expansions: health, attacks, where they spawn and how to beat them.",
};

const entries = monsters.map(({ slug, name, aliases, kind, expansion, art, icon, stats }) => ({
  slug,
  name,
  aliases,
  kind,
  expansion,
  art,
  icon,
  health: stats?.health ?? null,
}));

export default function MonstersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Monsters and bosses">
        Everything in Risk of Rain 2 that wants you dead, and how to beat it. Pick one to see its attacks, its damage and where it lives.
      </PageTitle>
      <MonsterBrowser monsters={entries} kinds={monsterKinds} />
    </div>
  );
}
