import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = {
  title: "Runs",
  description:
    "Player-submitted Risk of Rain 2 runs, filtered by survivor, difficulty and game version. Submissions are not open yet.",
  // Hidden from search until there is something to find here. Then remove this and add the page to sitemap.ts.
  robots: { index: false },
};

export default function RunsPage() {
  return (
    <ComingSoon
      title="Runs"
      intro="Submissions aren't open yet, so there are no runs to show."
      plans={[
        ["Send in a run", "Enter it by hand or upload a screenshot of your end screen. No mods needed."],
        ["Public archive", "Wins and losses, filtered by survivor, difficulty and game version."],
        ["Checked entries", "Each run shows where it came from and whether it has been verified."],
      ]}
      link={{ href: "/survivors", label: "Browse survivors" }}
    />
  );
}
