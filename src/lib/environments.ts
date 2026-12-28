import artifactData from "@/data/artifacts.json";
import environmentData from "@/data/environments.json";
import routeData from "@/data/environment-routes.json";
import { stages } from "./environment-stages";
import type { Artifact, Environment, EnvironmentRoute, ExpansionId, StageId, Way } from "./types";

/** Not in the database yet, like the survivor details. */
export const environments = environmentData as Environment[];
/** Every artifact that has a code. Rebirth is unlocked in Prime Meridian instead. */
export const artifacts = artifactData as Artifact[];
export const routes = routeData as EnvironmentRoute[];

/** "Stage 2", "Final stage" or "Hidden realm", for one environment. */
export const stageName = (stage: StageId) => stages[stage].replace(/s$/, "");

export const getEnvironment = (slug: string) => environments.find((e) => e.slug === slug);

export const environmentImage = ({ slug }: { slug: string }) => `/environments/${slug}.webp`;

const teleporterStage = ({ stage }: Environment) => Number(stage) || null;

/** On the normal path, where the teleporter picks from every environment of the stage. */
export const isNormalStage = (e: Environment) => teleporterStage(e) !== null && !e.path;

/** Every way to reach an environment, the ones shared by all normal stages first. */
export function waysTo(e: Environment): Way[] {
  const stage = teleporterStage(e);
  if (!stage) return e.ways;
  const ways: Way[] = [];
  const twin = e.loop && getEnvironment(e.loop.other)?.name;
  const looped = e.loop?.role === "after";

  if (isNormalStage(e) && stage === 1) {
    if (!looped) ways.push({ title: "Start a run", steps: ["Every run starts on a random Stage 1 environment."] });
    if (e.loop?.role !== "before") {
      ways.push({
        title: "Loop back to Stage 1",
        steps: [
          "On [[Sky Meadow]] or [[Helminth Hatchery]], turn the outer ring of the teleporter to the planet before you start it.",
          "Finish the teleporter event and step through.",
          looped
            ? `You land on a random Stage 1 environment. After looping, this one takes the place of [[${twin}]].`
            : "You land on a random Stage 1 environment.",
        ],
      });
    }
  } else if (isNormalStage(e)) {
    ways.push({
      title: `Finish Stage ${stage - 1}`,
      steps: [
        ...(looped ? [`Loop at least once. From then on, this takes the place of [[${twin}]].`] : []),
        `Finish the teleporter event on any Stage ${stage - 1} environment.`,
        `The teleporter picks a random Stage ${stage} environment, so you won't always land here.`,
      ],
    });
  }
  ways.push(...e.ways);
  // The wiki only confirms Lunar Seers for the normal stages and the Path of the Colossus.
  if (e.dream && (isNormalStage(e) || e.path === "colossus")) {
    ways.push({
      title: "With a Lunar Seer",
      steps: [
        `Go to the [[Bazaar Between Time]] after Stage ${stage === 1 ? 5 : stage - 1}.`,
        `Look for the Lunar Seer that says “${e.dream}” and pay it 3 Lunar Coins.`,
        "Leave through the Blue Portal.",
      ],
    });
  }
  return ways;
}

/** What happens when you finish the environment. */
export function nextFrom(e: Environment) {
  if (e.after) return e.after;
  if (e.stage === "5") {
    return "The outer ring of the teleporter decides. Leave it pointing at the moon for [[Commencement]], or turn it to the planet to loop back to Stage 1.";
  }
  return `Finish the teleporter event to go to a random Stage ${Number(e.stage) + 1} environment.`;
}

/** Portals that can open on any normal environment of a stage. */
export function sideExits(e: Environment): { to: string; expansion: ExpansionId; text: string }[] {
  if (!isNormalStage(e)) return [];
  const green = { "1": "Reformed Altar", "2": "Treeborn Colony", "3": "Prime Meridian" }[e.stage as string];
  return [
    ...(green
      ? [{ to: green, expansion: "sots" as const, text: "Charge a Halcyon Shrine and kill the Halcyonite." }]
      : []),
    ...(e.stage === "3"
      ? [
          { to: "Conduit Canyon", expansion: "ac" as const, text: "Use the Access Node, then finish the teleporter event." },
          { to: "A Moment, Fractured", expansion: "base" as const, text: "Finish the teleporter event after you've looped." },
        ]
      : []),
    { to: "Bazaar Between Time", expansion: "base", text: "Give a Newt Altar 1 Lunar Coin, then finish the teleporter event." },
  ];
}

export const environmentTitle = (e: Environment) =>
  `${e.name} - How to Get There in Risk of Rain 2`;

export function environmentDescription(e: Environment) {
  const kind = Number(e.stage) ? `a Stage ${e.stage} environment` : `a ${stageName(e.stage).toLowerCase()}`;
  const slab = artifacts.some((a) => a.places.some((p) => p.environment === e.slug));
  const extras = [e.altars?.spots.length && "Newt Altar spots", slab && "artifact slabs", e.finds.length && "secrets", e.monsters.length && "monsters"]
    .filter(Boolean)
    .join(", ")
    .replace(/, ([^,]+)$/, " and $1");
  return `How to reach ${e.name}, ${kind} in Risk of Rain 2 (RoR2)${extras ? `, plus its ${extras}` : ""}.`;
}
