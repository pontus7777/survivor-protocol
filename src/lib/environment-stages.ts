import type { StageId } from "./types";

/* Apart from environments.ts, so the picker doesn't send all the environment data to the browser. */

export const stages: Record<StageId, string> = {
  "1": "Stage 1",
  "2": "Stage 2",
  "3": "Stage 3",
  "4": "Stage 4",
  "5": "Stage 5",
  final: "Final stages",
  hidden: "Hidden realms",
};
export const stageIds: StageId[] = ["1", "2", "3", "4", "5", "final", "hidden"];
