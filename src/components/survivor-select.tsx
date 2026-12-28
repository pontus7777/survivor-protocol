"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  armorReduction,
  difficulties,
  difficultyIds,
  expansions,
  round,
  statsAtLevel,
  type DifficultyId,
} from "@/lib/game";
import type { Survivor, SurvivorDetails } from "@/lib/types";
import { ExpansionLabel, ExpansionLegend } from "./expansion-legend";
import { SkillIcon, SkillText } from "./skill-text";
import { SurvivorArt } from "./survivor-art";

const tabs = ["Overview", "Skills", "Loadout"] as const;
type Tab = (typeof tabs)[number];

interface Props {
  survivors: Survivor[];
  details: Record<string, SurvivorDetails>;
}

/** The game's character select screen. The address decides who is selected. */
export function SurvivorSelect(props: Props) {
  return <SelectScreen {...props} slug={useSelectedLayoutSegment()} />;
}

/*
 * The loadout lives in the address, as #0.1.0.2 with one number per slot and the
 * skin last, so any loadout can be shared as a link.
 */
const onHashChange = (update: () => void) => {
  addEventListener("hashchange", update);
  return () => removeEventListener("hashchange", update);
};

function useLoadout({ slots, skins }: SurvivorDetails) {
  const hash = useSyncExternalStore(onHashChange, () => location.hash, () => "");
  const sizes = [...slots.map((s) => s.skills.length), skins.length];
  const saved = hash.slice(1).split(".").map(Number);
  const picks = sizes.map((size, i) => (saved[i] > 0 && saved[i] < size ? Math.trunc(saved[i]) : 0));
  const pick = (index: number, choice: number) => {
    const next = picks.map((p, i) => (i === index ? choice : p));
    const { pathname, search } = location;
    const loadout = next.some(Boolean) ? `#${next.join(".")}` : "";
    history.replaceState(history.state, "", pathname + search + loadout);
    dispatchEvent(new Event("hashchange"));
  };
  return { picks, pick };
}

export function SelectScreen({ survivors, details, slug }: Props & { slug: string | null }) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [level, setLevel] = useState(1);
  const [difficulty, setDifficulty] = useState<DifficultyId>("rainstorm");

  const survivor = survivors.find((s) => s.slug === slug) ?? survivors[0];
  const about = details[survivor.slug];
  const { picks, pick } = useLoadout(about);
  const equipped = about.slots.map((s, i) => s.skills[picks[i]]);
  const skin = about.skins[picks[about.slots.length]];
  const { damage } = statsAtLevel(survivor, level);
  const Name = slug ? "h1" : "h2";

  return (
    <section
      aria-label="Character select"
      className="relative isolate overflow-hidden border-b border-line bg-[#0b0408]"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[560px] bg-[url(/survivors/cargo-bay.webp)] bg-size-[auto_100%] bg-position-[33%_0] bg-no-repeat mask-[linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent),linear-gradient(#000_75%,transparent)] mask-intersect lg:h-full lg:bg-size-[auto_118%] lg:bg-position-[46%_100%]"
        // The Heretic's picture was taken on the moon, not in the ship.
        style={survivor.slug === "heretic" ? { filter: "hue-rotate(245deg)" } : undefined}
      />
      <div className="mx-auto grid max-w-[1560px] gap-x-4 gap-y-5 px-4 py-5 sm:px-6 lg:h-[clamp(720px,calc(100svh-66px),920px)] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(400px,450px)_minmax(0,1fr)_280px] lg:py-8">
        <div className="bay-panel turn-left order-2 flex min-h-0 flex-col p-3 lg:order-none">
          {!slug && <h1 className="mb-2.5 text-2xl">Choose your survivor</h1>}
          <ul className="grid grid-cols-7 gap-1">
            {survivors.map((s) => (
              <li key={s.slug} style={{ "--tier": expansions[s.expansion].color } as React.CSSProperties}>
                <Link
                  href={`/survivors/${s.slug}`}
                  replace
                  scroll={false}
                  title={s.name}
                  aria-label={s.name}
                  aria-current={s === survivor ? "page" : undefined}
                  className="tile border-2! border-(--tier)/75! hover:border-(--tier)! aria-[current=page]:border-(--tier)! aria-[current=page]:shadow-[0_0_0_2px_#fff]!"
                >
                  <SurvivorArt survivor={s} className="size-full" />
                </Link>
              </li>
            ))}
          </ul>
          <ExpansionLegend short className="mt-1.5 justify-between gap-x-2! text-sm" />

          <div className="mt-1.5 text-center">
            <Name className="text-4xl">{survivor.name}</Name>
            <p className="mt-0.5 text-mute">{survivor.title}</p>
          </div>
          <div role="group" aria-label="Show" className="mt-2 grid grid-cols-3 gap-1.5">
            {tabs.map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => setTab(t)}
                className="min-h-11 border border-[#5b4a78] bg-[#2a2040] font-display text-lg hover:border-ink aria-pressed:border-2 aria-pressed:border-ink aria-pressed:bg-[#5a5a62]"
              >
                {t}
              </button>
            ))}
          </div>
          <div
            key={survivor.slug + tab}
            tabIndex={0}
            role="region"
            aria-label={`${survivor.name}: ${tab}`}
            className="mt-3 min-h-0 grow lg:overflow-y-auto lg:pr-2"
          >
            {tab === "Overview" && <Overview survivor={survivor} about={about} />}
            {tab === "Skills" && (
              <>
                <ul className="space-y-3.5">
                  {equipped.map((skill, i) => (
                    <li key={i} className="flex gap-3">
                      <SkillIcon skill={skill} />
                      <div className="min-w-0">
                        <h3 className="flex flex-wrap items-baseline gap-x-2 text-xl">
                          {skill.name}
                          <span className="font-label text-base text-mute">
                            {about.slots[i].slot}
                            {skill.cooldown && `, ${skill.cooldown}`}
                          </span>
                        </h3>
                        <p className="mt-0.5 leading-snug">
                          <SkillText skill={skill} damage={damage} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-mute">
                  Brackets show the damage at level {level}, before items and crits.
                </p>
              </>
            )}
            {tab === "Loadout" && (
              <div className="space-y-4">
                {about.slots.map((s, i) => (
                  <Choice
                    key={s.slot}
                    label={s.slot}
                    options={s.skills}
                    picked={picks[i]}
                    onPick={(n) => pick(i, n)}
                  />
                ))}
                {about.skins.length > 1 && (
                  <Choice
                    label="Skin"
                    options={about.skins}
                    picked={picks[about.slots.length]}
                    onPick={(n) => pick(about.slots.length, n)}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="order-1 flex min-h-0 flex-col items-center justify-end lg:order-none lg:pb-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={skin.image}
            src={skin.image}
            width={skin.width}
            height={skin.height}
            alt={`${survivor.name}, ${skin.name} skin`}
            className="deploy h-[340px] w-auto max-w-full object-contain object-bottom lg:h-auto lg:max-h-[min(660px,82%)] lg:min-h-0 lg:w-[min(100%,580px)]"
          />
          <ShareLoadout />
        </div>

        <Stats
          survivor={survivor}
          survivors={survivors}
          level={level}
          onLevel={setLevel}
          difficulty={difficulty}
          onDifficulty={setDifficulty}
        />
      </div>
    </section>
  );
}

function Overview({ survivor, about }: { survivor: Survivor; about: SurvivorDetails }) {
  return (
    <div className="space-y-4">
      <p className="text-lg leading-snug">{about.description}</p>
      <dl className="space-y-3">
        <div>
          <dt className="font-label text-mute">Comes with</dt>
          <dd className="text-lg">
            <ExpansionLabel id={survivor.expansion} />
          </dd>
        </div>
        <div>
          <dt className="font-label text-mute">How to unlock</dt>
          <dd>
            {survivor.slug === "heretic" ? (
              "Hold all four Heresy items in one run: Visions, Hooks, Strides and Essence of Heresy."
            ) : about.unlock ? (
              <>
                <b className="font-medium">{about.unlock.name}</b>: {about.unlock.how}
              </>
            ) : (
              "Available from the start."
            )}
          </dd>
        </div>
        <div>
          <dt className="font-label text-mute">If they escape</dt>
          <dd className="italic">{about.win}</dd>
        </div>
        <div>
          <dt className="font-label text-mute">If they don&apos;t</dt>
          <dd className="italic">{about.lose}</dd>
        </div>
      </dl>
    </div>
  );
}

function Choice({
  label,
  options,
  picked,
  onPick,
}: {
  label: string;
  options: { name: string; icon: string | null; unlock?: { name: string; how: string } }[];
  picked: number;
  onPick: (index: number) => void;
}) {
  const { name, unlock } = options[picked];
  return (
    <div role="group" aria-label={label}>
      <p className="flex items-baseline justify-between gap-3 font-label text-lg">
        <span className="text-mute">{label}</span>
        <span className="text-right">{name}</span>
      </p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {options.map((o, i) => (
          <button
            key={o.name}
            title={o.name}
            aria-label={o.name}
            aria-pressed={i === picked}
            onClick={() => onPick(i)}
            className="size-13 border-2 border-transparent bg-black/40 p-0.5 opacity-60 hover:opacity-100 aria-pressed:border-[#ffd84a] aria-pressed:opacity-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {o.icon && <img src={o.icon} alt="" className="size-full object-contain" />}
          </button>
        ))}
      </div>
      {unlock && (
        <p className="mt-1 text-sm text-mute">
          Unlock with {unlock.name}: {unlock.how}
        </p>
      )}
    </div>
  );
}

function ShareLoadout() {
  const [message, setMessage] = useState("");
  const share = () =>
    navigator.clipboard.writeText(location.href).then(
      () => setMessage("Link copied"),
      () => setMessage("Couldn't copy. Use the address bar."),
    );
  return (
    <div className="mt-3 flex flex-col items-center">
      <button
        onClick={share}
        className="min-h-12 border border-[#7fd858] bg-[#2f7d1f] px-8 font-display text-xl [clip-path:polygon(12px_0,calc(100%-12px)_0,100%_12px,100%_100%,0_100%,0_12px)] hover:bg-[#3c9a29]"
      >
        Copy loadout link
      </button>
      <p role="status" className="h-6 pt-1 text-sm">
        {message}
      </p>
    </div>
  );
}

function Stats({
  survivor,
  survivors,
  level,
  onLevel,
  difficulty,
  onDifficulty,
}: {
  survivor: Survivor;
  survivors: Survivor[];
  level: number;
  onLevel: (level: number) => void;
  difficulty: DifficultyId;
  onDifficulty: (id: DifficultyId) => void;
}) {
  const mode = difficulties[difficulty];
  const now = statsAtLevel(survivor, level);
  const armor = now.armor + mode.armor;
  const best = (key: "health" | "damage" | "armor") =>
    Math.max(...survivors.map((s) => statsAtLevel(s, level)[key]));
  const bars = [
    { label: "Health", value: now.health, max: best("health") },
    { label: "Damage", value: now.damage, max: best("damage") },
    { label: "Armor", value: armor, max: best("armor") + mode.armor },
  ];
  const facts = [
    ["Health regen", `${round(now.regen * mode.regen)} hp/s`],
    ["Move speed", `${now.speed} m/s`],
    ["Damage blocked", `${Math.round(armorReduction(armor) * 100)}%`],
    ["Effective health", String(Math.round(now.health / (1 - armorReduction(armor))))],
  ];

  return (
    <div className="bay-panel turn-right order-3 self-start lg:order-none lg:max-h-full lg:overflow-y-auto">
      <h2 className="bay-heading" style={{ "--bar": "#3aa0dc" } as React.CSSProperties}>
        Stats
      </h2>
      <div className="p-4">
        <label className="block">
          <span className="flex items-baseline justify-between font-label text-lg text-mute">
            Level <span className="font-display text-3xl text-ink">{level}</span>
          </span>
          <input
            type="range"
            min={1}
            max={30}
            value={level}
            onChange={(e) => onLevel(Number(e.target.value))}
            className="h-10 w-full accent-[#3aa0dc]"
          />
        </label>
        <dl className="mt-1 space-y-3">
          {bars.map((b) => (
            <div key={b.label}>
              <dt className="float-left font-label text-lg">{b.label}</dt>
              <dd>
                <span className="block text-right font-display text-2xl tabular-nums">{round(b.value)}</span>
                <span className="mt-0.5 block h-2 bg-white/10" aria-hidden>
                  <span className="block h-full bg-ember" style={{ width: `${(b.value / b.max) * 100}%` }} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-mute">A full bar is the best of all {survivors.length} survivors.</p>
        <dl className="mt-3 space-y-1.5 border-t border-[#59627a] pt-3">
          {facts.map(([term, value]) => (
            <div key={term} className="flex items-baseline justify-between gap-3">
              <dt className="font-label text-lg text-mute">{term}</dt>
              <dd className="font-display text-xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <h2 className="bay-heading" style={{ "--bar": "#9a6be0" } as React.CSSProperties}>
        Difficulty
      </h2>
      <div className="flex items-center gap-3 px-3 py-2">
        <div role="group" aria-label="Difficulty" className="flex shrink-0">
          {difficultyIds.map((id) => (
            <button
              key={id}
              title={difficulties[id].name}
              aria-label={difficulties[id].name}
              aria-pressed={id === difficulty}
              onClick={() => onDifficulty(id)}
              className="grid size-10 place-items-center border border-transparent opacity-60 hover:opacity-100 aria-pressed:border-ink aria-pressed:bg-white/10 aria-pressed:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/difficulty/${id}.webp`} alt="" className="size-8" />
            </button>
          ))}
        </div>
        <p role="status" className="min-h-14 text-sm leading-tight">
          <b className="block font-display text-lg leading-tight font-normal">{mode.name}</b>
          <span className="text-mute">{mode.note}</span>
        </p>
      </div>
    </div>
  );
}
