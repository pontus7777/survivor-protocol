import Link from "next/link";
import { Fragment } from "react";
import { expansions, rarities, rarityIds } from "@/lib/game";
import { artifacts, difficultyNames, endings, formatDate, formatTime, killerName, modeNames, outcomes, threats } from "@/lib/runs";
import type { Pickup, PlayerUpload, Run, RunItem, Threat } from "@/lib/runs";
import type { Item, MonsterLinks, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";
import { SurvivorArt } from "./survivor-art";

export type RunItemInfo = Pick<Item, "slug" | "name" | "rarity" | "image">;
export type RunSurvivorInfo = Pick<Survivor, "slug" | "name" | "expansion" | "image">;

/** Everything about one run. Shown on its own page, and on the upload page before it is sent. */
export function RunDetails({
  run,
  items,
  survivors,
  monsters,
}: {
  run: Run;
  items: RunItemInfo[];
  survivors: RunSurvivorInfo[];
  monsters: MonsterLinks;
}) {
  const active = run.artifacts.map((id) => artifacts[id]).filter(Boolean);
  const facts = [
    ["Result", outcomes[run.outcome].name],
    ["Ending", endings[run.ending]?.text],
    ["Difficulty", difficultyNames[run.difficulty]],
    ["Mode", run.game_mode === "eclipse" ? null : modeNames[run.game_mode]],
    ["Time", formatTime(run.duration_seconds)],
    ["Stages cleared", run.stages_cleared],
    ["Played", formatDate(run.played_at)],
    ["Expansions", run.expansions.map((id) => expansions[id].name).join(", ") || "None"],
    ["Artifacts", active.join(", ")],
    ["Mods", run.is_modded ? "Has content this site doesn't know" : null],
  ].filter(([, value]) => value !== null && value !== undefined && value !== "");

  return (
    <div className="space-y-8">
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt className="font-label text-base text-mute">{term}</dt>
            <dd
              className="text-lg font-medium"
              style={term === "Result" ? { color: outcomes[run.outcome].color } : undefined}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {run.players.map((p) => (
        <Player key={p.player_number} player={p} solo={run.players.length === 1} items={items} survivors={survivors} monsters={monsters} />
      ))}
    </div>
  );
}

const whole = (n: number | null) => n?.toLocaleString("en-US");

function Player({
  player: p,
  solo,
  items,
  survivors,
  monsters,
}: {
  player: PlayerUpload;
  solo: boolean;
  items: RunItemInfo[];
  survivors: RunSurvivorInfo[];
  monsters: MonsterLinks;
}) {
  const survivor = survivors.find((s) => s.slug === p.survivor_slug);
  const bySlug = new Map(items.map((i) => [i.slug, i]));
  const order = (r: RunItem) => rarityIds.indexOf(bySlug.get(r.item_slug)!.rarity);
  const known = p.items.filter((r) => bySlug.has(r.item_slug)).sort((a, b) => order(a) - order(b) || b.quantity - a.quantity);
  const pickups = p.pickups.filter((r) => bySlug.has(r.item_slug));
  const stats = [
    ["Level", p.level],
    ["Kills", whole(p.kills)],
    ["Damage dealt", whole(p.damage_dealt)],
    ["Kills by allies", p.minion_kills ? whole(p.minion_kills) : null],
    ["Damage by allies", p.minion_damage ? whole(p.minion_damage) : null],
    ["Damage taken", whole(p.damage_taken)],
    ["Items collected", whole(p.items_collected)],
    ["Gold collected", whole(p.gold)],
  ].filter(([, value]) => value !== null && value !== undefined);
  const name = survivor?.name ?? p.survivor_slug;

  return (
    <section className="frame p-5 sm:p-7">
      <div className="flex items-center gap-4">
        {survivor && (
          <span className="tile w-20 shrink-0" style={{ "--tier": expansions[survivor.expansion].color } as React.CSSProperties}>
            <SurvivorArt survivor={survivor} className="size-16" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-3xl">
            <Link href={`/survivors/${p.survivor_slug}`} className="hover:text-ember">
              {name}
            </Link>
          </h2>
          {(p.display_name || !solo) && (
            <p className="truncate text-lg text-mute">{p.display_name ?? `Player ${p.player_number}`}</p>
          )}
          {p.died !== null && (
            <p className="text-lg">
              {p.died ? (p.killer ? `Killed by ${killerName(p.killer, survivors)}` : "Died, cause unknown") : "Survived"}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-line py-5 sm:grid-cols-4">
        {stats.map(([term, value]) => (
          <div key={term}>
            <dt className="font-label text-base text-mute">{term}</dt>
            <dd className="font-display text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <Threats player={p} survivors={survivors} monsters={monsters} />

      <ItemRow title="Items at the end" items={known.filter((r) => r.quantity > 0)} count={(r) => r.quantity} info={bySlug} />
      <ItemRow title="Used up" items={known.filter((r) => r.used_up > 0)} count={(r) => r.used_up} info={bySlug} />

      {pickups.length > 0 && <Pickups pickups={pickups} info={bySlug} />}
    </section>
  );
}

const shownThreats = 5;

function Threats({
  player,
  survivors,
  monsters,
}: {
  player: PlayerUpload;
  survivors: RunSurvivorInfo[];
  monsters: MonsterLinks;
}) {
  const all = threats(player, survivors, monsters);
  if (!all.length) return null;
  const shown = all.filter((t, n) => n < shownThreats || t.killer);
  const rest = all.filter((t) => !shown.includes(t));
  const known = all.reduce((sum, t) => sum + t.damage, 0);
  const total = Math.max(player.damage_taken ?? 0, known);
  const percent = (damage: number) => {
    const share = (100 * damage) / total;
    return share < 1 ? "Under 1%" : `${Math.round(share)}%`;
  };

  return (
    <>
      <h3 className="mt-6 mb-3 text-2xl">What hurt most, and what to do about it</h3>
      <ol className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
        {shown.map((t) => (
          <li key={t.name}>
            <div className="flex items-baseline justify-between gap-4 text-lg">
              <span className="font-medium">
                <ThreatName threat={t} />
                {t.killer && <span className="ml-2 font-label text-base" style={{ color: outcomes.loss.color }}>Final blow</span>}
              </span>
              {t.damage > 0 && (
                <span className="shrink-0 tabular-nums">
                  {whole(t.damage)} <span className="text-mute">({percent(t.damage)})</span>
                </span>
              )}
            </div>
            {t.damage > 0 && (
              <div className="mt-1 h-1.5 bg-line" aria-hidden>
                <div className="h-full bg-ember" style={{ width: `${(100 * t.damage) / total}%` }} />
              </div>
            )}
            {t.tip && <p className="mt-2 max-w-prose text-mute">{t.tip}</p>}
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-lg hover:text-ember">
            {rest.length} more, {whole(rest.reduce((sum, t) => sum + t.damage, 0))} damage together
          </summary>
          <p className="mt-2 max-w-prose text-mute">
            {rest.map((t, n) => (
              <Fragment key={t.name}>
                {n > 0 && ", "}
                <ThreatName threat={t} /> {whole(t.damage)}
              </Fragment>
            ))}
          </p>
        </details>
      )}
      {known < total && known > 0 && (
        <p className="mt-4 text-mute">
          The game didn&apos;t record what caused the other {whole(total - known)} ({percent(total - known)}) of the damage taken.
        </p>
      )}
    </>
  );
}

function ThreatName({ threat: { name, page } }: { threat: Threat }) {
  if (!page) return name;
  return (
    <Link href={`/monsters/${page.slug}`} className="text-ink underline decoration-line underline-offset-4 hover:text-ember">
      {name}
    </Link>
  );
}

function ItemRow({
  title,
  items,
  count,
  info,
}: {
  title: string;
  items: RunItem[];
  count: (r: RunItem) => number;
  info: Map<string, RunItemInfo>;
}) {
  if (!items.length) return null;
  return (
    <>
      <h3 className="mt-6 mb-3 text-2xl">{title}</h3>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((r) => (
          <li key={r.item_slug}>
            <ItemTile item={info.get(r.item_slug)!} label={count(r) > 1 ? `×${count(r)}` : ""} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Pickups({ pickups, info }: { pickups: Pickup[]; info: Map<string, RunItemInfo> }) {
  const timed = pickups.some((p) => p.seconds !== null);
  return (
    <>
      <h3 className="mt-6 mb-1 text-2xl">Pickup order</h3>
      <p className="mb-3 text-mute">
        {timed
          ? "Every pickup, with the time on the run timer."
          : "By first pickup. The game only lists items the player still had at the end, and doesn't save times."}
      </p>
      <ol className="flex flex-wrap gap-x-1.5 gap-y-3">
        {pickups.map((p, n) => (
          <li key={n} className="text-center">
            <ItemTile item={info.get(p.item_slug)!} />
            <span className="mt-1 block font-label text-base leading-none text-mute">
              {p.seconds === null ? n + 1 : formatTime(p.seconds)}
              {p.stage !== null && <span className="block">Stage {p.stage}</span>}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function ItemTile({ item, label }: { item: RunItemInfo; label?: string }) {
  return (
    <Link
      href={`/items/${item.slug}`}
      title={item.name}
      aria-label={`${item.name}${label ? ` ${label}` : ""}`}
      className="tile relative w-14"
      style={{ "--tier": rarities[item.rarity].color } as React.CSSProperties}
    >
      <ItemArt item={item} />
      {label && (
        <span className="absolute right-0.5 bottom-0.5 bg-coal/85 px-1 font-label text-base leading-tight font-semibold text-ink">
          {label}
        </span>
      )}
    </Link>
  );
}
