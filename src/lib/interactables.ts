import data from "@/data/interactables.json";
import type { Interactable, Portal } from "./interactable-groups";

export const interactables = data.interactables as Interactable[];
export const portals = data.portals as Portal[];
/** Details that could be wrong, and why. */
export const interactableDoubts = data.doubts;
