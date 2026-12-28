import { Suspense } from "react";
import { EnvironmentPicker, Picker } from "@/components/environment-picker";
import { environments } from "@/lib/environments";

const entries = environments.map(({ slug, name, stage, expansion }) => ({ slug, name, stage, expansion }));

/** The picker stays put, with its search and scroll, while the panel next to it changes. */
export default function EnvironmentsLayout({ children }: LayoutProps<"/environments">) {
  return (
    <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 pt-8 sm:px-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <Suspense fallback={<Picker environments={entries} slug={null} />}>
        <EnvironmentPicker environments={entries} />
      </Suspense>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
