import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getItems, getSurvivors } from "@/lib/data";
import { environments } from "@/lib/environments";
import { monsters } from "@/lib/monsters";

/** Pages of single runs are left out on purpose. */
const pages = ["", "/items", "/survivors", "/runs", "/runs/stats", "/runs/community", "/planner", "/synergies", "/environments", "/monsters", "/interactables", "/status-effects"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = (await getItems()).map((i) => `/items/${i.slug}`);
  const survivors = (await getSurvivors()).map((s) => `/survivors/${s.slug}`);
  const places = environments.map((e) => `/environments/${e.slug}`);
  const enemies = monsters.map((m) => `/monsters/${m.slug}`);
  return [...pages, ...survivors, ...items, ...places, ...enemies].map((path) => ({ url: `${site.url}${path}` }));
}
