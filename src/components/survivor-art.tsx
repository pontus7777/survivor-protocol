import { Box } from "lucide-react";
import type { Survivor } from "@/lib/types";
import { survivorIcons } from "./survivor-icons";

/** The survivor's portrait, or a stand-in symbol when there is none. */
export function SurvivorArt({
  survivor,
  className,
}: {
  survivor: Pick<Survivor, "slug" | "image">;
  className: string;
}) {
  if (survivor.image) {
    // The files are already small and compressed, so they skip the image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={survivor.image} alt="" className={`object-contain ${className}`} />;
  }
  const Icon = survivorIcons[survivor.slug] ?? Box;
  return <Icon aria-hidden className={className} strokeWidth={1.5} />;
}
