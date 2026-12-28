import gameIds from "@/data/game-ids.json";
import { artifacts, difficultyNames, endings, type GameMode, type PlayerUpload, type RunItem, type RunUpload } from "./runs";
import type { ExpansionId } from "./types";

/*
 * Reads a run report, the XML file the game saves after each run. Runs in the browser, so
 * the file stays on the player's computer and only the fields in RunUpload are sent.
 */

const ids: Record<"survivors" | "items" | "usedItems" | "equipment", Record<string, string>> = gameIds;
const helperItems = new Set(gameIds.helperItems);

const modes: Record<string, GameMode> = {
  ClassicRun: "classic",
  EclipseRun: "eclipse",
  InfiniteTowerRun: "simulacrum",
  WeeklyRun: "prismatic-trials",
};
const difficulties: Record<string, string> = { Easy: "drizzle", Normal: "rainstorm", Hard: "monsoon" };
const expansionIds: Record<string, ExpansionId> = { DLC1: "sotv", DLC2: "sots", DLC3: "ac", DLC4: "hc" };

/** A problem to show the player, in words they can act on. */
export class ReportError extends Error {}

export interface ParsedReport {
  run: RunUpload;
  /** The uploader's own name in the game. Not part of the run unless they ask for it. */
  ownName: string | null;
}

export async function parseReport(xml: string, itemExpansions: Map<string, ExpansionId>): Promise<ParsedReport> {
  const root = new DOMParser().parseFromString(xml, "text/xml").documentElement;
  if (root.nodeName !== "RunReport") throw new ReportError("This isn't a Risk of Rain 2 run report.");
  const text = (tag: string) => child(root, tag)?.textContent?.trim() ?? "";

  const reportId = text("runGuid").toLowerCase();
  const ending = text("gameEnding");
  const players = [...(child(root, "playerInfos")?.children ?? [])];
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(reportId) || !players.length) {
    throw new ReportError("This run report is incomplete.");
  }
  if (!ending) throw new ReportError("This run hasn't ended yet.");

  const mode = modes[text("gameModeName")];
  if (!mode) throw new ReportError("This game mode isn't supported.");

  const rules = readRules(text("ruleBook"));
  const difficultyId = rules.difficulty ?? "";
  const difficulty = difficulties[difficultyId] ?? difficultyId.replace(/^Eclipse(\d)$/, "eclipse-$1");
  if (!(difficulty in difficultyNames)) throw new ReportError("This difficulty isn't supported. It may come from a mod.");

  const expansions = Object.keys(expansionIds).filter((id) => rules.on.has(`Expansions.${id}`));
  const available = new Set<ExpansionId>(["base", ...expansions.map((id) => expansionIds[id])]);
  const disabled = [...rules.off]
    .map((rule) => rule.split("."))
    .map(([kind, id]) => (kind === "Items" ? ids.items[id] : kind === "Equipment" ? ids.equipment[id] : undefined))
    // Items from an expansion that is off are always disabled, so they aren't listed one by one.
    .filter((slug): slug is string => !!slug && available.has(itemExpansions.get(slug)!));

  const own = players.findIndex((p) => value(p, "localPlayerIndex") === "0");
  const profile = own >= 0 ? value(players[own], "userProfileFileName") : "";
  const parsed = players.map(readPlayer);
  const duration = Math.max(1, Math.floor(number(text("runStopwatchValue"))));

  return {
    ownName: own >= 0 ? value(players[own], "name").slice(0, 32).trim() || null : null,
    run: {
      report_id: reportId,
      game_mode: mode,
      difficulty,
      outcome: endings[ending]?.outcome ?? "other",
      ending,
      duration_seconds: duration,
      total_seconds: Math.max(duration, Math.floor(number(text("snapshotRunTime")))),
      stages_cleared: Math.max(...players.map((p) => number(stats(p).get("highestStagesCompleted")))),
      played_at: readDate(text("runStartTimeUtc")),
      is_modded: rules.unknown,
      expansions: expansions.map((id) => expansionIds[id]),
      artifacts: Object.keys(artifacts).filter((id) => rules.on.has(`Artifacts.${id}`)),
      disabled_items: disabled,
      uploader_key: profile ? await hash(profile) : null,
      uploader_player: own >= 0 ? own + 1 : null,
      players: parsed,
    },
  };
}

function readPlayer(player: Element, index: number): PlayerUpload {
  const survivor = ids.survivors[value(player, "bodyName")];
  if (!survivor) throw new ReportError("This survivor isn't on the site. They may come from a mod.");
  const stat = stats(player);
  const count = (name: string) => Math.round(number(stat.get(name)));

  const items = new Map<string, RunItem>();
  const add = (slug: string | undefined, field: "quantity" | "used_up" | "collected", amount: number) => {
    if (!slug || !(amount > 0)) return;
    const item = items.get(slug) ?? { item_slug: slug, quantity: 0, used_up: 0, collected: 0 };
    item[field] += Math.round(amount);
    items.set(slug, item);
  };
  for (const stack of child(player, "itemStacks")?.children ?? []) {
    add(ids.items[stack.nodeName], "quantity", number(stack.textContent));
    add(ids.usedItems[stack.nodeName], "used_up", number(stack.textContent));
  }
  for (const [name, amount] of stat) {
    if (name.startsWith("totalCollected.")) add(ids.items[name.slice(15)], "collected", number(amount));
  }
  // MUL-T holds two pieces of equipment, and some items add more.
  for (const id of new Set(value(player, "equipment").split(/\s+/))) add(ids.equipment[id], "quantity", 1);

  const order = value(player, "itemAcquisitionOrder").split(/\s+/);
  const pickups = [...new Set(order.map((id) => ids.items[id] ?? ids.usedItems[id]).filter(Boolean))];
  const killer = value(player, "killerBodyName");
  const damageSources = [...stat]
    .filter(([name]) => name.startsWith("damageTakenFrom."))
    .map(([name, damage]) => ({ source: name.slice(16), damage: Math.round(number(damage)) }))
    .filter(({ source, damage }) => /^\w{1,60}$/.test(source) && damage > 0);

  return {
    player_number: index + 1,
    survivor_slug: survivor,
    level: count("highestLevel") || null,
    display_name: null,
    died: value(player, "isDead") === "1",
    killer: /^\w{1,60}$/.test(killer) && killer !== "InvalidBody" ? killer : null,
    kills: count("totalKills"),
    minion_kills: count("totalMinionKills"),
    damage_dealt: count("totalDamageDealt"),
    minion_damage: count("totalMinionDamageDealt"),
    damage_taken: count("totalDamageTaken"),
    items_collected: count("totalItemsCollected"),
    gold: count("totalGoldCollected"),
    items: [...items.values()],
    pickups: pickups.map((slug) => ({ item_slug: slug, seconds: null, stage: null })),
    damage_sources: damageSources,
  };
}

/** The rule book is a list such as "Difficulty.Hard Artifacts.Command.Off Items.Bear.On". */
function readRules(ruleBook: string) {
  const on = new Set<string>();
  const off = new Set<string>();
  let difficulty: string | undefined;
  let unknown = false;
  for (const rule of ruleBook.split(/\s+/)) {
    const [kind, id, choice] = rule.split(".");
    if (kind === "Difficulty") difficulty = id;
    if (choice === "On") on.add(`${kind}.${id}`);
    if (choice === "Off") off.add(`${kind}.${id}`);
    // Mods that add content show up here. So does a game update until game-ids.json has it.
    unknown ||=
      (kind === "Items" && !(id in ids.items) && !(id in ids.usedItems) && !helperItems.has(id)) ||
      (kind === "Equipment" && !(id in ids.equipment)) ||
      (kind === "Artifacts" && !(id in artifacts));
  }
  return { on, off, difficulty, unknown };
}

/** The date is a .NET DateTime in binary form: 2 bits for its kind, then 100 ns ticks since year 1. */
function readDate(binary: string) {
  if (!/^-?\d{1,19}$/.test(binary)) throw new ReportError("This run report is incomplete.");
  const ticks = BigInt.asUintN(62, BigInt(binary));
  const date = new Date(Number((ticks - BigInt("621355968000000000")) / BigInt(10000)));
  if (Number.isNaN(date.getTime())) throw new ReportError("This run report is incomplete.");
  return date.toISOString();
}

async function hash(text: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const child = (parent: Element, tag: string) => [...parent.children].find((c) => c.nodeName === tag);
const value = (parent: Element, tag: string) => child(parent, tag)?.textContent?.trim() ?? "";
const number = (text: string | null | undefined) => Number(text) || 0;

function stats(player: Element) {
  const sheet = child(player, "statSheet");
  const fields = sheet && child(sheet, "fields");
  return new Map([...(fields?.children ?? [])].map((f) => [f.nodeName, f.textContent ?? ""]));
}
