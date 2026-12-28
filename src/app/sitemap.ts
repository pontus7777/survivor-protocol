import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getItems, getSurvivors } from "@/lib/data";

/** Pages without content yet (runs) are left out until they have some. */
const pages = ["", "/items", "/survivors", "/synergies", "/mechanics", "/status-effects"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = (await getItems()).map((i) => `/items/${i.slug}`);
  const survivors = (await getSurvivors()).map((s) => `/survivors/${s.slug}`);
  return [...pages, ...survivors, ...items].map((path) => ({ url: `${site.url}${path}` }));
}
