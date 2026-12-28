import Link from "next/link";
import { Fragment } from "react";
import items from "@/data/items.json";
import { effectSections } from "@/lib/effects";
import { environments } from "@/lib/environments";
import { monsters } from "@/lib/monsters";

/** Items come after effects, because a few share a name and the item page says more. */
const pages = new Map([
  ...effectSections.flatMap((s) =>
    s.groups.flatMap((g) => g.effects.map((e) => [e.name, `/status-effects#${e.id}`] as const)),
  ),
  ...items.map((i) => [i.name, `/items/${i.slug}`] as const),
  ...environments.map((e) => [e.name, `/environments/${e.slug}`] as const),
  ...monsters.map((m) => [m.name, `/monsters/${m.slug}`] as const),
]);

/** Turns [[Name]] and [[Name|other words]] into links to that environment, monster, item or status effect. */
export function EnvironmentText({ text }: { text: string }) {
  return text.split(/\[\[(.+?)\]\]/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const [name, label = name] = part.split("|");
    const href = pages.get(name);
    if (!href) return label;
    return (
      <Link key={i} href={href} className="underline decoration-mute underline-offset-4 hover:text-ember">
        {label}
      </Link>
    );
  });
}
