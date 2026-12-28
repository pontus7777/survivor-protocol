import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Synergies" };

export default function SynergiesPage() {
  return (
    <ComingSoon
      title="Synergies"
      intro="Which items work together, and on whom. No combinations are listed yet."
      plans={[
        ["Item with item", "Combinations that beat their parts, and why they work."],
        ["Item with survivor", "How well an item fits one survivor's kit."],
        ["Combination explorer", "Choose what you're carrying and see what to look for next."],
      ]}
      link={{ href: "/items", label: "Browse items" }}
    />
  );
}
