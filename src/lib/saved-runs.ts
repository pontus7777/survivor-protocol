import { useSyncExternalStore } from "react";
import type { RunUpload } from "./runs";
import { toSavedRun, type SavedRun } from "./stats";

/*
 * The player's own runs, kept in this browser so stats keep growing after the game
 * deletes its older report files. Nothing here is sent anywhere.
 */

const storageKey = "own-runs";
const none: SavedRun[] = [];
const listeners = new Set<() => void>();
let cache: { text: string | null; runs: SavedRun[] } = { text: null, runs: none };

const id = (run: SavedRun) => `${run.report_id} ${run.uploader_key}`;

function load(): SavedRun[] {
  let text: string | null = null;
  try {
    text = localStorage.getItem(storageKey);
    if (text !== cache.text) cache = { text, runs: text ? (JSON.parse(text) as SavedRun[]) : none };
  } catch {
    // Storage is blocked or damaged. Start over.
    cache = { text, runs: none };
  }
  return cache.runs;
}

function store(runs: SavedRun[]) {
  try {
    if (runs.length) localStorage.setItem(storageKey, JSON.stringify(runs));
    else localStorage.removeItem(storageKey);
    return true;
  } catch {
    return false;
  } finally {
    listeners.forEach((l) => l());
  }
}

/** Returns false when the browser wouldn't keep them. */
export function rememberRuns(runs: RunUpload[]) {
  const all = new Map(load().map((r) => [id(r), r]));
  for (const run of runs) {
    const saved = toSavedRun(run);
    if (saved) all.set(id(saved), saved);
  }
  return store([...all.values()]);
}

export const forgetRuns = () => store([]);

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** Null until the browser has taken over from the server. */
export const useSavedRuns = () => useSyncExternalStore<SavedRun[] | null>(subscribe, load, () => null);
