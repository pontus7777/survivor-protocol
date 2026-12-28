import Link from "next/link";
import { Fragment } from "react";
import items from "@/data/items.json";
import { environments } from "@/lib/environments";

const pages = new Map([
  ...items.map((i) => [i.name, `/items/${i.slug}`] as const),
  ...environments.map((e) => [e.name, `/environments/${e.slug}`] as const),
]);

/** Turns [[Name]] and [[Name|other words]] into links to that environment or item. */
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
