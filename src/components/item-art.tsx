import { Box } from "lucide-react";
import type { Item } from "@/lib/types";
import { itemIcons } from "./item-icons";

/**
 * The item's artwork, or a stand-in symbol when there is none. Goes inside a .tile.
 * Leave `alt` out where the name is right next to it, or screen readers say it twice.
 */
export function ItemArt({
  item,
  alt = "",
  eager,
}: {
  item: Pick<Item, "slug" | "image">;
  alt?: string;
  eager?: boolean;
}) {
  if (item.image) {
    return (
      // The files are already small and compressed, so they skip the image optimizer.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.image}
        alt={alt}
        width={128}
        height={128}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="size-[88%] object-contain"
      />
    );
  }
  const Icon = itemIcons[item.slug] ?? Box;
  return <Icon aria-hidden className="size-1/2" strokeWidth={1.5} />;
}
