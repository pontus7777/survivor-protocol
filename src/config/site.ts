/** The site name lives here and nowhere else. Change it once to rebrand. */
export const site = {
  name: "Survivor Protocol",
  description:
    "A community database for Risk of Rain 2: every item, every survivor, and rankings built from real runs.",
  nav: [
    { href: "/", label: "Dashboard" },
    { href: "/items", label: "Items" },
    { href: "/survivors", label: "Survivors" },
    { href: "/runs", label: "Runs" },
    { href: "/synergies", label: "Synergies" },
    { href: "/mechanics", label: "Mechanics" },
  ],
} as const;
