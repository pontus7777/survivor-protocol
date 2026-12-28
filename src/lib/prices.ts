import type { DifficultyId } from "./game";

/** How fast time makes the run harder. Eclipse counts as Monsoon. */
const timeScale: Record<DifficultyId, number> = { drizzle: 1, rainstorm: 2, monsoon: 3 };

export interface RunMoment {
  difficulty: DifficultyId;
  players: number;
  stagesCompleted: number;
  /** Run time when the stage starts. */
  minutes: number;
}

/** The game's difficulty coefficient. It starts at 1 for one player and drives prices, gold and monsters. */
export function difficultyCoefficient({ difficulty, players, stagesCompleted, minutes }: RunMoment) {
  const start = 1 + 0.3 * (players - 1);
  const perMinute = 0.0506 * timeScale[difficulty] * players ** 0.2;
  return (start + minutes * perMinute) * 1.15 ** stagesCompleted;
}

/** Prices are fixed when a stage starts. The game drops the decimals. */
export const goldPrice = (base: number, coefficient: number) => Math.floor(base * coefficient ** 1.25);

/** Barrels and monsters pay in step with the coefficient, so they fall behind prices. */
export const goldReward = (base: number, coefficient: number) => Math.floor(base * coefficient);

export const gold = (amount: number) => `$${amount.toLocaleString("en-US")}`;

/** The price of each try at a Shrine of Chance, the total so far, and the chance to have won at least once. */
export function shrineOfChanceTries(firstPrice: number, tries = 5) {
  let price = firstPrice;
  let total = 0;
  return Array.from({ length: tries }, (_, i) => {
    if (i > 0) price = Math.floor(price * 1.4);
    total += price;
    return { price, total, won: 1 - 0.45 ** (i + 1) };
  });
}
