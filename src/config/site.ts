export type NavPage = { label: string; href: string; about: string };
export type NavEntry = { label: string; href: string; pages?: undefined } | { label: string; href?: string; pages: NavPage[] };

/** The site name and address live here and nowhere else. Change them once to rebrand or move. */
export const site = {
  name: "Survivor Protocol",
  /** No slash at the end. Page links, the sitemap and link previews are built from this. */
  url: "https://survivor-protocol.vercel.app",
  description:
    "Look up every item, piece of equipment and survivor in Risk of Rain 2 (RoR2), with stats, stacking numbers and all four expansions.",
  /** An entry with `pages` is a menu. Its `href` is the address all of its pages share, if they do. */
  nav: [
    { label: "Items", href: "/items" },
    { label: "Survivors", href: "/survivors" },
    { label: "Monsters", href: "/monsters" },
    { label: "Stages", href: "/environments" },
    {
      label: "Guides",
      pages: [
        { label: "Build planner", href: "/planner", about: "Try out a build and share it" },
        { label: "Interactables", href: "/interactables", about: "Chests, shrines and drones, with prices and odds" },
        { label: "Synergies", href: "/synergies", about: "Items that make each other better" },
        { label: "Status effects", href: "/status-effects", about: "What each buff and debuff does" },
      ],
    },
    {
      label: "Runs",
      href: "/runs",
      pages: [
        { label: "Upload", href: "/runs", about: "Get a page for each run to share" },
        { label: "Your stats", href: "/runs/stats", about: "Win rates and what kills you" },
        { label: "Community", href: "/runs/community", about: "How everyone's runs went" },
      ],
    },
  ] as NavEntry[],
};
