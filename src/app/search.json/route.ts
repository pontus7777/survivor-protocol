import { site } from "@/config/site";
import { getItems, getSurvivors } from "@/lib/data";
import { effectKinds, effectSections } from "@/lib/effects";
import { environments, stageName } from "@/lib/environments";
import { expansions, rarities } from "@/lib/game";
import { interactableGroups } from "@/lib/interactable-groups";
import { interactables } from "@/lib/interactables";
import { monsterIcon, monsterKinds, monsters } from "@/lib/monsters";
import type { SearchEntry } from "@/lib/search";
import { itemKind } from "@/lib/seo";

/** Everything the site search can find. The browser loads it when someone opens the search. */
export async function GET() {
  const [items, survivors] = await Promise.all([getItems(), getSurvivors()]);
  const entries: SearchEntry[] = [
    ...survivors.map((s) => ({
      name: s.name,
      kind: "Survivor",
      href: `/survivors/${s.slug}`,
      image: s.image ?? undefined,
      color: expansions[s.expansion].color,
    })),
    ...items.map((i) => ({
      name: i.name,
      kind: itemKind(i),
      href: `/items/${i.slug}`,
      image: i.image ?? undefined,
      color: rarities[i.rarity].color,
    })),
    ...monsters.map((m) => ({
      name: m.name,
      kind: monsterKinds[m.kind].one,
      href: `/monsters/${m.slug}`,
      image: monsterIcon(m),
      color: expansions[m.expansion].color,
      aliases: m.aliases,
    })),
    ...environments.map((e) => ({
      name: e.name,
      kind: stageName(e.stage),
      href: `/environments/${e.slug}`,
      image: `/environments/small/${e.slug}.webp`,
      color: expansions[e.expansion].color,
    })),
    ...interactables.map((i) => ({
      name: i.name,
      kind: interactableGroups[i.group].one,
      href: `/interactables#${i.id}`,
      image: i.image,
      aliases: i.aliases,
    })),
    ...effectSections.flatMap((s) =>
      s.groups.flatMap((g) =>
        g.effects.map((e) => ({
          name: e.name,
          kind: g.survivor ? `${effectKinds[e.kind].name}, ${g.name}` : effectKinds[e.kind].name,
          href: `/status-effects#${e.id}`,
          image: e.icons[0].image,
          color: effectKinds[e.kind].color,
        })),
      ),
    ),
    ...site.nav.flatMap((entry) =>
      entry.pages
        ? entry.pages.map((p) => ({ name: p.label, kind: entry.label, href: p.href }))
        : [{ name: entry.label, kind: "Page", href: entry.href }],
    ),
  ];
  return Response.json(entries);
}
