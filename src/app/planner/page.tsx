import type { Metadata } from "next";
import { Suspense } from "react";
import { BuildPlanner, Planner } from "@/components/build-planner";
import { PageTitle } from "@/components/page-title";
import { getItems, getSurvivors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Build Planner",
  description:
    "Plan a Risk of Rain 2 (RoR2) build: pick a survivor and items, see the stats they add up to, and share it with a link.",
};

export default async function PlannerPage() {
  const [items, survivors] = await Promise.all([getItems(), getSurvivors()]);
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Build planner">
        Plan a Risk of Rain 2 build: pick a survivor and items to see what they add up to. The build is saved in the page&apos;s address, so you can
        share it with a link.
      </PageTitle>
      <Suspense fallback={<Planner items={items} survivors={survivors} params={null} />}>
        <BuildPlanner items={items} survivors={survivors} />
      </Suspense>
    </div>
  );
}
