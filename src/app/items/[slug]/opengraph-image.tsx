import { notFound } from "next/navigation";
import { getItem, getItems } from "@/lib/data";
import { rarities } from "@/lib/game";
import { previewImage, previewSize } from "@/lib/preview-image";
import { itemKind } from "@/lib/seo";

export const alt = "The item's icon, name and effect";
export const size = previewSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getItems()).map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const item = await getItem((await params).slug);
  if (!item) notFound();
  return previewImage({
    label: `Risk of Rain 2 · ${itemKind(item)}`,
    title: item.name,
    text: item.description ?? item.quote ?? "",
    color: rarities[item.rarity].color,
    art: item.image,
  });
}
