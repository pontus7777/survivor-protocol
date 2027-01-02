import { Dashboard } from "@/components/dashboard";
import { SiteNameData } from "@/components/structured-data";
import { getItems, getSurvivors } from "@/lib/data";

export default async function DashboardPage() {
  const [items, survivors] = await Promise.all([getItems(), getSurvivors()]);
  return (
    <>
      <SiteNameData />
      <Dashboard items={items} survivors={survivors} />
    </>
  );
}
