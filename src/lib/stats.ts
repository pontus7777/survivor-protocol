import gameIds from "@/data/game-ids.json";
import { killerName, threats, type PlayerUpload, type RunUpload, type Threat } from "./runs";
import type { MonsterLinks } from "./types";

type Names = { slug: string; name: string }[];

/** Eclipse 1 to 8 count together, so each group has a chance of having enough runs. */
export const difficultyGroups = {
  drizzle: "Drizzle",
  rainstorm: "Rainstorm",
  monsoon: "Monsoon",
  eclipse: "Eclipse",
} as const;
export type DifficultyGroup = keyof typeof difficultyGroups;
export const difficultyGroupIds = Object.keys(difficultyGroups) as DifficultyGroup[];
export const difficultyGroup = (difficulty: string) => difficulty.replace(/^eclipse-\d$/, "eclipse") as DifficultyGroup;

/** Obliterating is a choice to end the run, so it counts as neither a win nor a loss. */
export interface WinLoss {
  wins: number;
  losses: number;
}
export const decided = (r: WinLoss) => r.wins + r.losses;
export const percent = (part: number, whole: number) => `${Math.round((100 * part) / whole)}%`;
export const winRate = (r: WinLoss) => (decided(r) ? percent(r.wins, decided(r)) : "–");

/** What printers and scrappers leave behind. Nobody picks it for its effect. */
const isScrap = (slug: string) => slug.startsWith("item-scrap-");

export interface ItemCount {
  slug: string;
  /** What the list is sorted by. */
  amount: number;
  label: string;
}

export interface KillerCount extends Pick<Threat, "name" | "page" | "tip"> {
  deaths: number;
  damage: number;
}

// Personal -------------------------------------------------------------------

/** What is remembered about a run in the player's own browser. Teammates are left out. */
export type SavedRun = Pick<
  RunUpload,
  "report_id" | "uploader_key" | "game_mode" | "difficulty" | "outcome" | "duration_seconds" | "stages_cleared" | "played_at"
> & { player: PlayerUpload };

/** Null when the report doesn't say which player's file it is. */
export function toSavedRun(run: RunUpload): SavedRun | null {
  const own = run.players.length === 1 ? run.players[0] : run.players.find((p) => p.player_number === run.uploader_player);
  if (!own) return null;
  const { report_id, uploader_key, game_mode, difficulty, outcome, duration_seconds, stages_cleared, played_at } = run;
  return {
    report_id,
    uploader_key,
    game_mode,
    difficulty,
    outcome,
    duration_seconds,
    stages_cleared,
    played_at,
    player: { ...own, display_name: null, pickups: [] },
  };
}

/** Simulacrum and Prismatic Trials have no ending to win like a normal run, so they are left out. */
export const isCounted = (run: Pick<RunUpload, "game_mode">) => run.game_mode === "classic" || run.game_mode === "eclipse";

export interface OwnSurvivor extends WinLoss {
  slug: string;
  runs: number;
  obliterated: number;
  mostStages: number;
}

export function personalStats(runs: SavedRun[], survivors: Names, pages: MonsterLinks) {
  const bySurvivor = new Map<string, OwnSurvivor>();
  const items = new Map<string, { copies: number; runs: number }>();
  const killers = new Map<string, KillerCount>();
  let seconds = 0;
  let deaths = 0;

  for (const { player, outcome, duration_seconds, stages_cleared } of runs) {
    seconds += duration_seconds;
    if (player.died) deaths++;

    const slug = player.survivor_slug;
    const s = bySurvivor.get(slug) ?? { slug, runs: 0, wins: 0, losses: 0, obliterated: 0, mostStages: 0 };
    s.runs++;
    if (outcome === "win") s.wins++;
    if (outcome === "loss") s.losses++;
    if (outcome === "obliterated") s.obliterated++;
    s.mostStages = Math.max(s.mostStages, stages_cleared);
    bySurvivor.set(slug, s);

    for (const { item_slug, quantity, used_up, collected } of player.items) {
      if (isScrap(item_slug)) continue;
      const item = items.get(item_slug) ?? { copies: 0, runs: 0 };
      // Equipment has no pickup count, only what was held at the end.
      item.copies += Math.max(collected, quantity + used_up);
      item.runs++;
      items.set(item_slug, item);
    }

    for (const { name, page, tip, damage, killer } of threats(player, survivors, pages)) {
      const k = killers.get(name) ?? { name, page, tip, deaths: 0, damage: 0 };
      if (killer) k.deaths++;
      k.damage += damage;
      killers.set(name, k);
    }
  }

  const all = [...bySurvivor.values()];
  return {
    seconds,
    deaths,
    wins: all.reduce((sum, s) => sum + s.wins, 0),
    losses: all.reduce((sum, s) => sum + s.losses, 0),
    obliterated: all.reduce((sum, s) => sum + s.obliterated, 0),
    survivors: all.sort((a, b) => b.runs - a.runs || b.wins - a.wins),
    items: [...items]
      .map(([slug, { copies, runs }]) => ({
        slug,
        amount: copies,
        label: `${copies} in ${runs} ${runs === 1 ? "run" : "runs"}`,
      }))
      .sort((a, b) => b.amount - a.amount),
    killers: [...killers.values()].sort((a, b) => b.deaths - a.deaths || b.damage - a.damage),
  };
}

// Community ------------------------------------------------------------------

/** What community_stats() in the database returns. */
export interface CommunityStats {
  runs: number;
  uploaders: number;
  /** One row per survivor and difficulty, and one without a difficulty for all together. */
  survivors: (WinLoss & { survivor_slug: string; difficulty: DifficultyGroup | null; uploaders: number })[];
  items: { item_slug: string; runs: number }[];
  killers: { killer: string; deaths: number }[];
}

/** Below this, one lucky evening or one good player would decide a survivor's place. */
export const minRuns = 20;
export const minUploaders = 5;
export const enough = (runs: number, uploaders: number) => runs >= minRuns && uploaders >= minUploaders;

export function communityItems({ items, runs }: CommunityStats): ItemCount[] {
  return items
    .filter((i) => !isScrap(i.item_slug))
    .map((i) => ({ slug: i.item_slug, amount: i.runs, label: `${percent(i.runs, runs)} of runs` }))
    .sort((a, b) => b.amount - a.amount);
}

export function communityKillers({ killers }: CommunityStats, survivors: Names, pages: MonsterLinks): KillerCount[] {
  const found = new Map<string, KillerCount>();
  for (const { killer, deaths } of killers) {
    const name = killer in gameIds.survivors ? "Themselves or a teammate" : killerName(killer, survivors);
    const k = found.get(name) ?? { name, page: pages[killer] ?? pages[name], deaths: 0, damage: 0 };
    k.deaths += deaths;
    found.set(name, k);
  }
  return [...found.values()].sort((a, b) => b.deaths - a.deaths);
}
