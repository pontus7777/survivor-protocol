import { difficulties, type DifficultyId, difficultyIds } from "@/lib/game";
import { gold, goldPrice, goldReward } from "@/lib/prices";

const stageNumbers = Array.from({ length: 10 }, (_, i) => i + 1);
const clock = (minutes: number) => `${Math.floor(minutes)}:${String(Math.round((minutes % 1) * 60)).padStart(2, "0")}`;

const examples = [
  ["Chest", 25],
  ["Large Chest", 50],
  ["Legendary Chest", 400],
] as const;

/** Pick a moment in a run. Every price on the page follows it. */
export function PriceCalculator({
  difficulty,
  onDifficulty,
  players,
  onPlayers,
  pace,
  onPace,
  stage,
  onStage,
  coefficientAt,
}: {
  difficulty: DifficultyId;
  onDifficulty: (id: DifficultyId) => void;
  players: number;
  onPlayers: (players: number) => void;
  /** Minutes spent on each stage. */
  pace: number;
  onPace: (minutes: number) => void;
  stage: number;
  onStage: (stage: number) => void;
  coefficientAt: (stage: number) => number;
}) {
  const chestPrices = stageNumbers.map((n) => goldPrice(25, coefficientAt(n)));
  const most = Math.max(...chestPrices);
  const coefficient = coefficientAt(stage);
  const barrel = goldReward(8, coefficient);
  return (
    <section aria-labelledby="prices" className="frame p-5 sm:p-6">
      <h2 id="prices" className="text-3xl">
        How prices grow
      </h2>
      <p className="mt-2 max-w-prose text-mute">
        Set up your run and pick a stage. Every gold price on this page changes with it.
      </p>
      <div className="mt-5 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="space-y-4">
          <div role="group" aria-label="Difficulty">
            <p className="mb-1.5 font-label text-base text-mute">Difficulty</p>
            <div className="flex flex-wrap gap-1.5">
              {difficultyIds.map((id) => (
                <button key={id} className="chip" aria-pressed={difficulty === id} onClick={() => onDifficulty(id)}>
                  {id === "monsoon" ? "Monsoon, Eclipse" : difficulties[id].name}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-label="Players">
            <p className="mb-1.5 font-label text-base text-mute">Players</p>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4].map((n) => (
                <button key={n} className="chip min-w-11" aria-pressed={players === n} onClick={() => onPlayers(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="font-label text-base text-mute">
              Time on each stage: <span className="text-ink">{pace} minutes</span>
            </span>
            <input
              type="range"
              min={1}
              max={15}
              step={0.5}
              value={pace}
              onChange={(e) => onPace(Number(e.target.value))}
              className="h-11 w-full cursor-pointer accent-ember"
            />
          </label>
        </div>

        <div>
          <p className="mb-2 font-label text-base text-mute">Price of a Chest on each stage</p>
          <div role="group" aria-label="Stage" className="grid h-44 grid-cols-10 gap-0.5">
            {stageNumbers.map((n) => (
              <button
                key={n}
                aria-pressed={n === stage}
                aria-label={`Stage ${n}, a Chest costs ${gold(chestPrices[n - 1])}`}
                title={`Stage ${n}, reached at ${clock((n - 1) * pace)}`}
                onClick={() => onStage(n)}
                className="group flex h-full min-w-0 flex-col justify-end text-center font-label leading-none"
              >
                <span className="mb-1 text-sm text-mute group-hover:text-ink group-aria-pressed:text-ink sm:text-base">
                  {chestPrices[n - 1].toLocaleString("en-US")}
                </span>
                <span
                  className="min-h-0.5 rounded-t bg-ember/45 group-hover:bg-ember/70 group-aria-pressed:bg-ember"
                  style={{ height: `${(chestPrices[n - 1] / most) * 68}%` }}
                />
                <span className="border-t border-line py-2 text-base text-mute group-hover:text-ink group-aria-pressed:bg-raised group-aria-pressed:font-medium group-aria-pressed:text-ember">
                  {n}
                </span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-4">
            <p className="font-label text-lg">
              Stage {stage}, reached at {clock((stage - 1) * pace)}
            </p>
            <dl className="mt-1 flex flex-wrap gap-x-7 gap-y-2">
              {examples.map(([name, base]) => (
                <div key={name}>
                  <dt className="font-label text-base text-mute">{name}</dt>
                  <dd className="font-display text-2xl text-[#f2d53c]">{gold(goldPrice(base, coefficient))}</dd>
                </div>
              ))}
              <div>
                <dt className="font-label text-base text-mute">A Barrel pays</dt>
                <dd className="font-display text-2xl">{gold(barrel)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
