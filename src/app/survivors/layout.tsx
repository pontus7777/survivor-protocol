import { Suspense } from "react";
import { SelectScreen, SurvivorSelect } from "@/components/survivor-select";
import { details, getSurvivors } from "@/lib/data";

/** The select screen stays put while the page below it changes with the survivor. */
export default async function SurvivorsLayout({ children }: LayoutProps<"/survivors">) {
  const survivors = await getSurvivors();
  return (
    <>
      <Suspense fallback={<SelectScreen survivors={survivors} details={details} slug={null} />}>
        <SurvivorSelect survivors={survivors} details={details} />
      </Suspense>
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">{children}</div>
    </>
  );
}
