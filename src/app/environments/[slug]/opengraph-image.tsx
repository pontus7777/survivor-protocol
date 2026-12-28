import { notFound } from "next/navigation";
import { environmentImage, environments, getEnvironment, stageName } from "@/lib/environments";
import { expansions } from "@/lib/game";
import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = "The environment's picture, name and description";
export const size = previewSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return environments.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const environment = getEnvironment((await params).slug);
  if (!environment) notFound();
  return previewImage({
    label: `Risk of Rain 2 · ${stageName(environment.stage)}`,
    title: environment.name,
    text: environment.about,
    color: expansions[environment.expansion].color,
    art: environmentImage(environment),
    crop: true,
  });
}
