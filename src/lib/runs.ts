import gameIds from "@/data/game-ids.json";
import type { ExpansionId } from "./types";

export type Outcome = "win" | "loss" | "obliterated" | "other";
export type GameMode = "classic" | "eclipse" | "simulacrum" | "prismatic-trials";

/** What submit_run() in the database accepts. Column names, so it reads the same on both sides. */
export interface RunUpload {
  report_id: string;
  game_mode: GameMode;
  difficulty: string;
  outcome: Outcome;
  ending: string;
  /** The timer shown in the game. */
  duration_seconds: number;
  /** Includes time the timer was paused, such as in the Bazaar. */
  total_seconds: number;
  stages_cleared: number;
  played_at: string;
  is_modded: boolean;
  expansions: ExpansionId[];
  artifacts: string[];
  disabled_items: string[];
  uploader_key: string | null;
  uploader_player: number | null;
  players: PlayerUpload[];
}

export interface PlayerStats {
  player_number: number;
  survivor_slug: string;
  level: number | null;
  display_name: string | null;
  died: boolean | null;
  /** The game's own name for what killed them. */
  killer: string | null;
  kills: number | null;
  minion_kills: number | null;
  damage_dealt: number | null;
  minion_damage: number | null;
  damage_taken: number | null;
  items_collected: number | null;
  gold: number | null;
}

export interface RunItem {
  item_slug: string;
  /** Held at the end. 0 when every copy was used up, scrapped or traded away. */
  quantity: number;
  used_up: number;
  collected: number;
}

export interface Pickup {
  item_slug: string;
  /** Report files don't have times. These are for runs sent by a mod. */
  seconds: number | null;
  stage: number | null;
}

export interface PlayerUpload extends PlayerStats {
  items: RunItem[];
  pickups: Pickup[];
}

/** A run as the pages show it. An uploaded report has these before it is sent, too. */
export type Run = Omit<RunUpload, "report_id" | "disabled_items" | "uploader_key" | "uploader_player">;

export const difficultyNames: Record<string, string> = {
  drizzle: "Drizzle",
  rainstorm: "Rainstorm",
  monsoon: "Monsoon",
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`eclipse-${n}`, `Eclipse ${n}`])),
};

export const modeNames: Record<GameMode, string> = {
  classic: "Classic",
  eclipse: "Eclipse",
  simulacrum: "Simulacrum",
  "prismatic-trials": "Prismatic Trials",
};

export const outcomes: Record<Outcome, { name: string; color: string }> = {
  win: { name: "Victory", color: "#7fd14b" },
  loss: { name: "Defeat", color: "#ee5f4a" },
  obliterated: { name: "Obliterated", color: "#5aa2ff" },
  other: { name: "Other ending", color: "#aeb0b8" },
};

/** Endings by the game's own name. Any other one is stored as "other" until it is added here. */
export const endings: Record<string, { outcome: Outcome; text?: string }> = {
  StandardLoss: { outcome: "loss" },
  EscapeSequenceFailed: { outcome: "loss", text: "Didn't escape the moon in time" },
  MainEnding: { outcome: "win", text: "Escaped the moon" },
  VoidEnding: { outcome: "win", text: "Left the Planetarium" },
  RebirthEndingDef: { outcome: "win", text: "Gifted with rebirth" },
  LimboEnding: { outcome: "win", text: "At rest in A Moment, Whole" },
  PrismaticTrialEnding: { outcome: "win", text: "Finished the trial" },
  ObliterationEnding: { outcome: "obliterated", text: "Vanished at the Obelisk" },
};

/** Artifacts by the game's own name. */
export const artifacts: Record<string, string> = {
  Bomb: "Spite",
  Command: "Command",
  Delusion: "Delusion",
  Devotion: "Devotion",
  EliteOnly: "Honor",
  Enigma: "Enigma",
  FriendlyFire: "Chaos",
  Glass: "Glass",
  MixEnemy: "Dissonance",
  MonsterTeamGainsItems: "Evolution",
  Prestige: "Prestige",
  RandomSurvivorOnRespawn: "Metamorphosis",
  Rebirth: "Rebirth",
  Sacrifice: "Sacrifice",
  ShadowClone: "Vengeance",
  SingleMonsterType: "Kin",
  Swarms: "Swarms",
  TeamDeath: "Death",
  WeakAssKnees: "Frailty",
  WispOnDeath: "Soul",
};

const monsters: Record<string, string> = gameIds.monsters;
const survivorIds: Record<string, string> = gameIds.survivors;

/** A readable name for what killed a player. */
export function killerName(killer: string, survivors: { slug: string; name: string }[]) {
  return (
    monsters[killer] ??
    survivors.find((s) => s.slug === survivorIds[killer])?.name ??
    // Not in the list yet: "FrostDragonBody" becomes "Frost Dragon".
    killer.replace(/Body$/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2")
  );
}

export function formatTime(seconds: number) {
  const s = String(seconds % 60).padStart(2, "0");
  const m = Math.floor(seconds / 60);
  return m < 60 ? `${m}:${s}` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${s}`;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "Engineer and MUL-T" */
export const teamName = (run: { players: { survivor_slug: string }[] }, survivors: { slug: string; name: string }[]) =>
  new Intl.ListFormat("en-GB").format(
    run.players.map((p) => survivors.find((s) => s.slug === p.survivor_slug)?.name ?? p.survivor_slug),
  );
