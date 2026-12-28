import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { SurvivorSelect } from "@/components/survivor-select";
import { getSurvivors } from "@/lib/data";

export const metadata: Metadata = { title: "Survivors" };

export default async function SurvivorsPage() {
  const survivors = await getSurvivors();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title="Survivors">
        Pick a survivor and drag the level to see how their base stats grow over a run.
      </PageTitle>
      <Suspense fallback={<p className="text-mute">Loading survivors…</p>}>
        <SurvivorSelect survivors={survivors} />
      </Suspense>
    </div>
  );
}
