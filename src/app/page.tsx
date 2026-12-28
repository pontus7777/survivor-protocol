import { Dashboard } from "@/components/dashboard";
import { getItems, getSurvivors } from "@/lib/data";

export default async function DashboardPage() {
  const [items, survivors] = await Promise.all([getItems(), getSurvivors()]);
  return <Dashboard items={items} survivors={survivors} />;
}
