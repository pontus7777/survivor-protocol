import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { Select, SurvivorSelect } from "@/components/survivor-select";
import { getSurvivors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Survivors: Base Stats by Level",
  description:
    "Compare health, damage, armor, regen and speed for every Risk of Rain 2 (RoR2) survivor at any level from 1 to 30.",
};

export default async function SurvivorsPage() {
  const survivors = await getSurvivors();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Survivors">
        Pick a survivor and drag the level to see how their base stats grow over a run.
      </PageTitle>
      <Suspense fallback={<Select survivors={survivors} />}>
        <SurvivorSelect survivors={survivors} />
      </Suspense>
    </div>
  );
}
