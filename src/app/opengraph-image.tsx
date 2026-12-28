import { site } from "@/config/site";
import { previewImage, previewSize } from "@/lib/preview-image";

export const alt = `${site.name}: Risk of Rain 2 items, survivors and stats`;
export const size = previewSize;
export const contentType = "image/png";

export default function Image() {
  return previewImage({
    label: "Risk of Rain 2 database",
    title: "Items, survivors and stats",
    text: "Look up any item, see how it stacks and compare survivors, with all four expansions.",
  });
}
