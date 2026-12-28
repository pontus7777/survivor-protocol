/** The site name and address live here and nowhere else. Change them once to rebrand or move. */
export const site = {
  name: "Survivor Protocol",
  /** No slash at the end. Page links, the sitemap and link previews are built from this. */
  url: "https://survivor-protocol.vercel.app",
  description:
    "Look up every item, piece of equipment and survivor in Risk of Rain 2 (RoR2), with stats, stacking numbers and all four expansions.",
  nav: [
    { href: "/", label: "Dashboard" },
    { href: "/items", label: "Items" },
    { href: "/survivors", label: "Survivors" },
    { href: "/runs", label: "Runs" },
    { href: "/synergies", label: "Synergies" },
    { href: "/mechanics", label: "Mechanics" },
    { href: "/environments", label: "Environments" },
    { href: "/monsters", label: "Monsters" },
    { href: "/status-effects", label: "Effects" },
  ],
} as const;
