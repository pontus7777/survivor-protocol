import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Mechanics" };

export default function MechanicsPage() {
  return (
    <ComingSoon
      title="Mechanics"
      intro="Calculators for the maths behind a run. None are ready yet."
      plans={[
        ["Stacking calculator", "What one more copy of an item really gives you."],
        ["Proc coefficients", "How often each skill triggers your items."],
        ["Soft caps", "The point where another copy stops being worth it."],
      ]}
      link={{ href: "/items", label: "Browse items" }}
    />
  );
}
