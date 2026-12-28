import monsterData from "@/data/monsters.json";
import { environments } from "./environments";
import type { Environment, Monster, MonsterKind, MonsterLinks, MonsterPage } from "./types";

export const monsters = monsterData as MonsterPage[];

export const monsterKinds: Record<MonsterKind, { name: string; one: string; why: string }> = {
  special: {
    name: "Final and special bosses",
    one: "Special boss",
    why: "Each waits in one place, or at the end of a path.",
  },
  boss: { name: "Bosses", one: "Boss", why: "Most guard teleporters. Later in a run they also walk around freely." },
  tough: { name: "Tough monsters", one: "Tough monster", why: "Kill these first in most fights." },
  common: { name: "Common monsters", one: "Common monster", why: "Weak alone, dangerous in groups." },
  summoned: {
    name: "Summoned and hidden",
    one: "Summoned or hidden",
    why: "These come from other monsters, or wait for you to open them.",
  },
};
export const monsterKindIds = Object.keys(monsterKinds) as MonsterKind[];

export const getMonster = (slug: string) => monsters.find((m) => m.slug === slug);

const byName = new Map(monsters.flatMap((m) => [m.name, ...m.aliases].map((name) => [name, m] as const)));
/** Also finds monsters that share a page, such as Geep on Gup's. */
export const getMonsterByName = (name: string) => byName.get(name);

const byBody = new Map(monsters.flatMap((m) => m.bodies.map((body) => [body, m] as const)));
/** Finds a monster by the game's internal name, such as "BeetleGuardBody" in a run report. */
export const getMonsterByBody = (body: string) => byBody.get(body);

/**
 * Page and picture of each monster, by internal and shown name. Small enough for the browser,
 * which reads run reports before they are sent.
 */
export const monsterLinks: MonsterLinks = Object.fromEntries(
  [...byName, ...byBody].map(([name, { slug, icon }]) => [name, { slug, icon }]),
);

export const monsterIcon = ({ icon }: Pick<MonsterPage, "icon">) => `/monsters/${icon}.webp`;
export const monsterArt = ({ slug }: Pick<MonsterPage, "slug">, small = false) =>
  `/monsters/art/${small ? "small/" : ""}${slug}.webp`;

/** The first stage a run can reach an environment on. Looped ones can't come up before stage 6. */
export const earliestStage = (e: Environment) => (Number(e.stage) || 1) + (e.loop?.role === "after" ? 5 : 0);

/** Every environment that lists the monster. */
export function placesOf(monster: MonsterPage): { environment: Environment; entry: Monster }[] {
  const names = [monster.name, ...monster.aliases];
  return environments.flatMap((environment) => {
    const entry = environment.monsters.find((m) => names.includes(m.name));
    return entry ? [{ environment, entry }] : [];
  });
}

export const monsterTitle = (m: MonsterPage) => `${m.name} - How to Beat It in Risk of Rain 2`;

export const monsterDescription = (m: MonsterPage) =>
  `How to beat ${m.name} in Risk of Rain 2 (RoR2): its health, attacks and damage, where it spawns and what to watch out for.`;

/** The monster a text such as "Clay Templar, on itself (50%)" starts with. "False Son: ..." is the survivor. */
export const monsterInText = (text: string) =>
  text.startsWith("False Son:")
    ? undefined
    : monsters
        .filter((m) => text.startsWith(m.name) && !/^[\w']/.test(text.slice(m.name.length)))
        .sort((a, b) => b.name.length - a.name.length)[0];
