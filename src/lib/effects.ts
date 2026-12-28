import doubtData from "@/data/status-effect-doubts.json";
import effectData from "@/data/status-effects.json";
import type { ExpansionId } from "./types";

export type EffectKind = "buff" | "debuff";

export interface StatusEffect {
  id: string;
  name: string;
  kind: EffectKind;
  /** The icons shown above the health bar. Labels say which state each one stands for. */
  icons: { image: string; label?: string }[];
  /** What it does, in one sentence. */
  what: string;
  /** How it behaves: stacking, refreshing, what stops it and what to do about it. */
  how: string;
  expansion: ExpansionId;
  stacks?: boolean;
  lasts?: string;
  /** Skills, enemies and places that cause it. */
  from?: string[];
  /** Slugs of items that cause it. */
  items?: string[];
}

export interface EffectGroup {
  id: string;
  name: string;
  why?: string;
  /** Slug, when every effect in the group belongs to one survivor. */
  survivor?: string;
  effects: StatusEffect[];
}

export interface EffectSection {
  id: string;
  name: string;
  why: string;
  groups: EffectGroup[];
}

export const effectSections = effectData as EffectSection[];

/** Details the sources disagree on or don't state. Each points to the effect it is about. */
export const effectDoubts: { effect: string; question: string; why: string }[] = doubtData;

export const effectKinds: Record<EffectKind, { name: string; color: string }> = {
  buff: { name: "Buff", color: "#8fe05c" },
  debuff: { name: "Debuff", color: "#ff7a6b" },
};
export const effectKindIds = Object.keys(effectKinds) as EffectKind[];
