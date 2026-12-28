import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getItems, getSurvivors } from "@/lib/data";
import { environments } from "@/lib/environments";

/** Pages without content yet (runs) are left out until they have some. */
const pages = ["", "/items", "/survivors", "/synergies", "/mechanics", "/environments", "/status-effects"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = (await getItems()).map((i) => `/items/${i.slug}`);
  const survivors = (await getSurvivors()).map((s) => `/survivors/${s.slug}`);
  const places = environments.map((e) => `/environments/${e.slug}`);
  return [...pages, ...survivors, ...items, ...places].map((path) => ({ url: `${site.url}${path}` }));
}
