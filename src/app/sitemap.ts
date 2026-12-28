import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getItems, getSurvivors } from "@/lib/data";

/** Pages of single runs are left out on purpose. */
const pages = ["", "/items", "/survivors", "/runs", "/synergies", "/mechanics"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = (await getItems()).map((i) => `/items/${i.slug}`);
  const survivors = (await getSurvivors()).map((s) => `/survivors/${s.slug}`);
  return [...pages, ...survivors, ...items].map((path) => ({ url: `${site.url}${path}` }));
}
