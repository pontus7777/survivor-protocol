import { notFound } from "next/navigation";
import { details, getSurvivors } from "@/lib/data";
import { expansions } from "@/lib/game";
import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = "The survivor's portrait, name and description";
export const size = previewSize;
export const contentType = "image/png";

export async function generateStaticParams() {
  return (await getSurvivors()).map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const survivor = (await getSurvivors()).find((s) => s.slug === slug);
  if (!survivor) notFound();
  return previewImage({
    label: "Risk of Rain 2 · Survivor",
    title: survivor.name,
    text: details[slug].description,
    color: expansions[survivor.expansion].color,
    art: survivor.image,
  });
}
