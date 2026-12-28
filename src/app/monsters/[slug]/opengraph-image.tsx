import { notFound } from "next/navigation";
import { expansions } from "@/lib/game";
import { getMonster, monsterArt, monsterIcon, monsterKinds, monsters } from "@/lib/monsters";
import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = "The monster's picture, name and description";
export const size = previewSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return monsters.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const monster = getMonster((await params).slug);
  if (!monster) notFound();
  return previewImage({
    label: `Risk of Rain 2 · ${monsterKinds[monster.kind].one}`,
    title: monster.name,
    // Links are written as [[Name]] or [[Name|other words]].
    text: monster.about.replace(/\[\[(?:[^\]|]+\|)?(.+?)\]\]/g, "$1"),
    color: expansions[monster.expansion].color,
    art: monster.art ? monsterArt(monster) : monsterIcon(monster),
    crop: monster.art,
  });
}
