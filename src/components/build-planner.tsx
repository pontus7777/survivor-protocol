"use client";

import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { bestItems, recommendations, stopFor } from "@/lib/best-items";
import {
  type Build,
  buildQuery,
  countOf,
  type Held,
  isEquipment,
  maxLevel,
  parseBuild,
  settle,
  teamwork,
  totals,
  uncounted,
  withCount,
} from "@/lib/build";
import { fold } from "@/lib/fold";
import { expansions, rarities, rarityIds } from "@/lib/game";
import { itemPriority } from "@/lib/item-priority";
import type { StackValue } from "@/lib/stack-value";
import { formatValue, hasCurve, valueAt } from "@/lib/stacking";
import type { Item, Survivor } from "@/lib/types";
import { ItemArt } from "./item-art";
import { SurvivorArt } from "./survivor-art";

interface Props {
  items: Item[];
  survivors: Survivor[];
}

const listed = (names: string[]) => new Intl.ListFormat("en", { type: "conjunction" }).format(names);
const copies = (n: number) => (n === 1 ? "1 copy" : `${n} copies`);
const tier = (item: Item) => ({ "--tier": rarities[item.rarity].color }) as React.CSSProperties;

export function BuildPlanner(props: Props) {
  return <Planner {...props} params={useSearchParams().toString()} />;
}

/** Also used without an address as the loading state, which is the version search engines read. */
export function Planner({ items, survivors, params }: Props & { params: string | null }) {
  const build = useMemo(
    () => parseBuild(new URLSearchParams(params ?? ""), survivors, items),
    [params, survivors, items],
  );
  /** What the last change did besides what was asked, and the address before it. */
  const [notice, setNotice] = useState<{ text: string; undo: string } | null>(null);
  const { survivor, held } = build;

  /** Starts from the address and not the last render, so quick presses all count. */
  const change = (edit: (build: Build) => Build) => {
    const before = parseBuild(new URLSearchParams(location.search), survivors, items);
    const after = edit(before);
    const undo = location.search || location.pathname;
    window.history.replaceState(null, "", buildQuery(after));
    const lost = before.held.filter((h) => !countOf(after.held, h.item.slug));
    return { before, after, lost, undo };
  };
  const setCount = (item: Item, count: number | ((now: number) => number)) => {
    const { before, after, lost, undo } = change((b) =>
      withCount(b, item, typeof count === "number" ? count : count(countOf(b.held, item.slug))),
    );
    const others = lost.filter((h) => h.item !== item);
    const intoVoid = after.held.find((h) => h.item.corrupts.includes(item.name));
    const text = intoVoid
      ? `${intoVoid.item.name} turns every ${item.name} into another copy of itself.`
      : others.length === 0
        ? ""
        : isEquipment(item)
          ? `${item.name} took the place of ${listed(others.map((h) => h.item.name))}.`
          : countOf(after.held, item.slug) > countOf(before.held, item.slug)
            ? `${item.name} replaced ${listed(others.map((h) => h.item.name))}, like in the game.`
            : `There's no room for ${listed(others.map((h) => h.item.name))} anymore.`;
    setNotice(text ? { text, undo } : null);
  };
  const add = (item: Item) => setCount(item, (now) => now + 1);

  const picks = recommendations(survivor.slug, items);
  const addPicks = () => {
    const { undo } = change((b) =>
      picks.reduce((next, { item }) => (countOf(next.held, item.slug) ? next : withCount(next, item, 1)), b),
    );
    setNotice({ text: `Added one copy of each of our top picks for ${survivor.name}.`, undo });
  };
  const clear = () => {
    const { undo } = change((b) => ({ ...b, held: [] }));
    setNotice({ text: "Removed every item.", undo });
  };

  return (
    <>
      <div className="mb-8">
        <div role="group" aria-label="Survivor" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {survivors.map((s) => (
            <button
              key={s.slug}
              aria-pressed={s === survivor}
              onClick={() => {
                const { lost, undo } = change((b) => settle({ ...b, survivor: s }));
                setNotice(
                  lost.length
                    ? { text: `${s.name} can't carry ${listed(lost.map((h) => h.item.name))} as well.`, undo }
                    : null,
                );
              }}
              className="group w-17 shrink-0 text-center"
              style={{ "--tier": expansions[s.expansion].color } as React.CSSProperties}
            >
              <span className="tile group-aria-pressed:shadow-[0_0_0_2px_var(--tier)]">
                <SurvivorArt survivor={s} className="size-full" />
              </span>
              <span className="mt-1 block font-label leading-tight text-mute group-hover:text-ink group-aria-pressed:text-ink">
                {s.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_320px]">
        <AddItems items={items} held={held} onAdd={add} />

        <div className="min-w-0 xl:col-start-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 className="mr-auto text-4xl">{survivor.name} build</h2>
            {held.length > 0 && (
              <>
                <button className="chip" onClick={clear}>
                  Remove all
                </button>
                {/* A new build gets a fresh button, so it never says "copied" about an old one. */}
                <ShareBuild key={params} />
              </>
            )}
          </div>
          <div role="status">
            {notice && (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 border border-line bg-panel px-4 py-2">
                {notice.text}
                <button
                  className="min-h-10 underline underline-offset-4 hover:text-ember"
                  onClick={() => {
                    window.history.replaceState(null, "", notice.undo);
                    setNotice(null);
                  }}
                >
                  Undo
                </button>
              </p>
            )}
          </div>

          {held.length === 0 ? (
            <div className="frame mt-4 p-6 sm:p-8">
              <h3 className="text-2xl">No items yet</h3>
              <p className="mt-2 max-w-prose text-mute">
                Press an item in the list to add a copy
                {picks.length > 0 && `, or start with one copy of each of our top picks for ${survivor.name}`}.
              </p>
              {picks.length > 0 && (
                <button className="btn mt-4" onClick={addPicks}>
                  Start with our top picks
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-4 border-t border-line">
              {held.map((h) => (
                <HeldItem
                  key={h.item.slug}
                  {...h}
                  value={stopFor(survivor.slug, h.item)}
                  skipOn={bestItems[survivor.slug]?.avoid.some((a) => a.item === h.item.slug) ? survivor.name : undefined}
                  onCount={setCount}
                />
              ))}
            </ul>
          )}
        </div>

        <Totals
          build={build}
          onLevel={(next) => {
            change((b) => ({ ...b, level: next }));
          }}
        />

        {held.length > 0 && (
          <div className="mt-6 min-w-0 space-y-12 lg:col-start-2">
            <Fit survivor={survivor} held={held} />
            <Suggestions survivor={survivor} held={held} items={items} onAdd={add} />
          </div>
        )}
      </div>
    </>
  );
}

/** Every item as an icon. Each press adds a copy. */
function AddItems({ items, held, onAdd }: { items: Item[]; held: Held[]; onAdd: (item: Item) => void }) {
  const [query, setQuery] = useState("");
  const [pointed, setPointed] = useState<Item | null>(null);
  const needle = fold(query.trim());
  const shown = items.filter((i) => fold(i.name).includes(needle));

  return (
    <section
      aria-label="Add items"
      className="frame flex flex-col p-4 lg:sticky lg:top-6 lg:row-span-3 lg:max-h-[calc(100dvh-3rem)]"
    >
      <h2 className="mb-3 text-2xl">Add items</h2>
      <input
        type="search"
        aria-label="Find an item"
        placeholder="Find an item"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && needle && shown.length) onAdd(shown[0]);
        }}
        className="h-12 w-full shrink-0 border border-line bg-coal px-3 text-lg placeholder:text-mute"
      />
      <p aria-hidden className="mt-2 shrink-0 truncate font-label text-lg" style={{ color: pointed ? rarities[pointed.rarity].color : undefined }}>
        {pointed?.name ?? <span className="text-mute">Each press adds one copy</span>}
      </p>
      <div
        className="relative mt-2 -mr-2 max-h-72 min-h-0 overflow-y-auto pr-2 lg:max-h-none"
        onPointerLeave={() => setPointed(null)}
      >
        {shown.length === 0 && <p className="py-2 text-mute">No item has that name.</p>}
        {rarityIds.map((id) => {
          const group = shown.filter((i) => i.rarity === id);
          if (!group.length) return null;
          return (
            <div key={id} role="group" aria-label={rarities[id].name} className="mb-3" style={tier(group[0])}>
              <p aria-hidden className="mb-1 font-label text-(--tier)">
                {rarities[id].name}
              </p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(46px,1fr))] gap-1">
                {group.map((item) => {
                  const count = countOf(held, item.slug);
                  return (
                    <button
                      key={item.slug}
                      title={item.name}
                      aria-label={`Add ${item.name}${count ? `, you have ${count}` : ""}`}
                      onClick={() => onAdd(item)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(item)}
                      onFocus={() => setPointed(item)}
                      className={`tile relative ${count ? "shadow-[inset_0_0_0_2px_var(--tier)]" : ""}`}
                    >
                      <ItemArt item={item} />
                      {count > 0 && (
                        <span className="absolute right-0 bottom-0 bg-coal/85 px-1 font-label text-base leading-tight font-medium text-ink">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Where this count stands against the point where we'd stop. */
function stopNote(count: number, { stop, source }: StackValue) {
  if (stop === null) return "No need to stop";
  if (stop === 0) return "We wouldn't take any";
  if (source === "limit") return count > stop ? `Copies past ${stop} do nothing` : `Game limit: ${copies(stop)}`;
  return count > stop ? `More than we'd take (${stop})` : `We'd stop at ${stop}`;
}

/** One item with its count and what that many copies do. */
function HeldItem({
  item,
  count,
  value,
  skipOn,
  onCount,
}: Held & {
  value: StackValue | null;
  /** The survivor's name, if we'd skip this item on them. */
  skipOn?: string;
  onCount: (item: Item, count: number | ((now: number) => number)) => void;
}) {
  const stats = item.stats.filter(hasCurve);
  const single = isEquipment(item);
  const over = value !== null && value.stop !== null && count > value.stop;
  const note = skipOn ? `We'd skip this on ${skipOn}` : value && !single && stopNote(count, value);
  const square = "grid size-11 place-items-center border border-line bg-panel hover:border-mute disabled:opacity-40";
  return (
    <li
      style={tier(item)}
      className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line py-4 sm:grid-cols-[56px_minmax(0,1fr)_auto]"
    >
      <span className="tile self-start">
        <ItemArt item={item} eager />
      </span>
      <div className="min-w-0">
        <h3 className="text-2xl">
          <Link href={`/items/${item.slug}`} prefetch={false} className="text-(--tier) hover:underline">
            {item.name}
          </Link>
        </h3>
        {stats.length > 0 ? (
          <dl className="mt-1 flex flex-wrap gap-x-5">
            {stats.map((stat) => (
              <div key={stat.label} className="flex gap-x-1.5">
                <dt className="text-mute">{stat.label}</dt>
                <dd className="font-medium">{formatValue(valueAt(stat.curve, count), stat.unit)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-1 max-w-prose">{item.quote ?? item.description}</p>
        )}
        {note && <p className={`mt-1 font-label ${over || skipOn ? "text-ember" : "text-mute"}`}>{note}</p>}
      </div>
      <div className="col-start-2 flex items-center gap-1 self-start sm:col-start-3">
        {!single && (
          <>
            <button className={square} aria-label={`One less ${item.name}`} disabled={count === 1} onClick={() => onCount(item, (now) => now - 1)}>
              <Minus aria-hidden className="size-4" />
            </button>
            {/* The key puts the real count back after the buttons, or after typing something that isn't a number. */}
            <input
              key={count}
              inputMode="numeric"
              aria-label={`Copies of ${item.name}`}
              defaultValue={count}
              onFocus={(e) => e.target.select()}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              onBlur={(e) => {
                const typed = Number.parseInt(e.target.value, 10);
                if (typed >= 1 && typed !== count) onCount(item, typed);
                else e.target.value = String(count);
              }}
              className="h-11 w-13 border border-line bg-coal text-center font-display text-xl tabular-nums"
            />
            <button className={square} aria-label={`One more ${item.name}`} onClick={() => onCount(item, (now) => now + 1)}>
              <Plus aria-hidden className="size-4" />
            </button>
          </>
        )}
        <button
          className="grid size-11 place-items-center text-mute hover:text-ink"
          aria-label={`Remove ${item.name}`}
          onClick={() => onCount(item, 0)}
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
    </li>
  );
}

const whole = (n: number) => formatValue(Math.round(n));
const tenth = (n: number) => formatValue(Math.round(n * 10) / 10);

/** The survivor's stats without items next to the same stats with the build. */
function Totals({ build, onLevel }: { build: Build; onLevel: (level: number) => void }) {
  const { survivor, level, held } = build;
  const bare = totals({ ...build, held: [] });
  const now = totals(build);
  const left = uncounted(held);

  type Row = [label: string, show: (t: typeof now) => string, hint?: string];
  const groups: { name: string; rows: Row[]; extra?: boolean }[] = [
    {
      name: "Damage",
      rows: [
        ["Base damage", (t) => tenth(t.damage)],
        ["Attack speed", (t) => `${tenth(t.attackSpeed)}%`],
        ...(now.weakPoints ? [] : [["Critical chance", (t) => `${tenth(t.critChance)}%`] satisfies Row]),
        ["Critical damage", (t) => `${tenth(t.critDamage)}%`],
        [
          now.weakPoints ? `${now.attack} hit on a weak point` : `Average ${now.attack} hit`,
          (t) => whole(t.hit),
          now.weakPoints ? undefined : "Critical strikes included",
        ],
        ["10-second cooldown", (t) => `${tenth(t.cooldown)} s`, "How long such a skill takes with this build"],
      ],
    },
    {
      name: "Staying alive",
      rows: [
        ["Health", (t) => whole(t.health)],
        ["Shield", (t) => whole(t.shield)],
        ["Armor", (t) => tenth(t.armor)],
        ["Effective health", (t) => whole(t.effectiveHealth), "Damage it takes to kill you, with shield and armor"],
        ["Block chance", (t) => `${tenth(t.block)}%`],
        ["Health regen", (t) => `${tenth(t.regen)} hp/s`],
      ],
    },
    {
      name: "Movement",
      rows: [
        ["Move speed", (t) => `${tenth(t.speed)} m/s`],
        ["Sprint speed", (t) => `${tenth(t.sprint)} m/s`],
      ],
    },
    {
      name: "Extras",
      extra: true,
      rows: [
        ["Extra jumps", (t) => whole(t.jumps)],
        ["Extra Secondary uses", (t) => whole(t.secondary)],
        ["Extra Utility uses", (t) => whole(t.utility)],
        ["Extra Special uses", (t) => whole(t.special)],
        ["Luck", (t) => whole(t.luck), now.luck < 0 ? "Chances roll again and can fail" : "Failed chances roll again"],
      ],
    },
  ];

  return (
    <section aria-labelledby="totals" className="frame p-5 lg:col-start-2 xl:sticky xl:top-6 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto">
      <div className="flex items-center justify-between gap-4">
        <h2 id="totals" className="text-3xl">
          Totals
        </h2>
        <label className="flex items-center gap-2 font-label text-lg text-mute">
          Level
          <select
            value={level}
            onChange={(e) => onLevel(Number(e.target.value))}
            className="h-11 border border-line bg-coal px-2 font-display text-xl text-ink"
          >
            {Array.from({ length: maxLevel }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      </div>
      <table className="mt-3 w-full">
        <thead>
          <tr className="text-right align-bottom font-label leading-tight text-mute">
            <td />
            <th scope="col" className="w-18 pb-1 pl-2 font-normal">
              No items
            </th>
            <th scope="col" className="w-20 pb-1 pl-2 font-normal">
              This build
            </th>
          </tr>
        </thead>
        {groups.map(({ name, rows, extra }) => {
          const shown = extra ? rows.filter(([, show]) => show(now) !== show(bare)) : rows;
          if (!shown.length) return null;
          return (
            <tbody key={name}>
              <tr>
                <th scope="rowgroup" colSpan={3} className="pt-3 pb-1 text-left font-display text-xl font-normal">
                  {name}
                </th>
              </tr>
              {shown.map(([label, show, hint]) => {
                const changed = show(now) !== show(bare);
                return (
                  <tr key={label} className="border-t border-line/60 align-baseline">
                    <th scope="row" className="py-1.5 text-left font-label text-lg leading-tight font-normal">
                      {label}
                      {hint && <span className="block text-sm text-mute">{hint}</span>}
                    </th>
                    <td className="pl-2 text-right whitespace-nowrap text-mute tabular-nums">{show(bare)}</td>
                    <td className={`pl-2 text-right font-medium whitespace-nowrap tabular-nums ${changed ? "text-ember" : ""}`}>
                      {show(now)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          );
        })}
      </table>
      <div className="mt-4 space-y-2 text-mute">
        <p>
          On Rainstorm, counting only effects that always work. 100% attack speed is {survivor.name}&apos;s normal
          speed.
        </p>
        {left.partly.map(({ item, part }) => (
          <p key={item.slug}>
            From {item.name}, only the {part}.
          </p>
        ))}
        {left.fully.length > 0 && (
          <details>
            <summary className="min-h-8 cursor-pointer text-ink underline underline-offset-4 hover:text-ember">
              {left.fully.length === 1 ? "1 item isn't" : `${left.fully.length} items aren't`} in these totals
            </summary>
            <p className="mt-1">
              {listed(left.fully.map((i) => i.name))}. These depend on what happens in a fight, or do something the
              totals don&apos;t show.
            </p>
          </details>
        )}
      </div>
    </section>
  );
}

/** What works together, what doesn't, and what does little for this survivor. */
function Fit({ survivor, held }: { survivor: Survivor; held: Held[] }) {
  const { good, bad } = teamwork(held);
  const avoid = (bestItems[survivor.slug]?.avoid ?? []).flatMap((note) => {
    const found = held.find((h) => h.item.slug === note.item);
    return found ? [{ item: found.item, why: note.why }] : [];
  });
  const icons = (list: Item[]) => (
    <span className="flex flex-wrap items-start gap-1 self-start">
      {list.map((item) => (
        <Link key={item.slug} href={`/items/${item.slug}`} prefetch={false} title={item.name} aria-label={item.name} className="tile w-11" style={tier(item)}>
          <ItemArt item={item} />
        </Link>
      ))}
    </span>
  );
  const section = (title: string, intro: string, rows: { id: string; list: Item[]; name: string; why: string }[]) =>
    rows.length > 0 && (
      <section>
        <h2 className="text-3xl">{title}</h2>
        <p className="mt-1 text-mute">{intro}</p>
        <ul className="mt-3 border-t border-line">
          {rows.map((row) => (
            <li key={row.id} className="grid gap-x-5 gap-y-2 border-b border-line py-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
              {icons(row.list)}
              <div>
                <h3 className="text-xl">{row.name}</h3>
                <p className="mt-1 max-w-prose">{row.why}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  const unique = (list: { item: Item }[]) => [...new Set(list.map((l) => l.item))];

  return (
    <>
      {section(
        "Works together",
        "Items in this build that make each other better.",
        good.map(({ synergy, givers, takers }) => ({
          id: synergy.id,
          list: unique([...givers, ...takers]),
          name: synergy.name,
          why: synergy.why,
        })),
      )}
      {section(
        "Gets in the way",
        `Items in this build that work against each other, or that we'd skip on ${survivor.name}.`,
        [
          ...bad.map(({ synergy, givers, takers }) => ({
            id: synergy.id,
            list: unique([...givers, ...takers]),
            name: `${listed(unique(givers).map((i) => i.name))} with ${listed(unique(takers).map((i) => i.name))}`,
            why: givers.map((g) => `${g.item.name}: ${g.note}.`).join(" "),
          })),
          ...avoid.map(({ item, why }) => ({ id: item.slug, list: [item], name: item.name, why })),
        ],
      )}
    </>
  );
}

/** The best items from the survivor's priority list that this build doesn't have. */
function Suggestions({
  survivor,
  held,
  items,
  onAdd,
}: {
  survivor: Survivor;
  held: Held[];
  items: Item[];
  onAdd: (item: Item) => void;
}) {
  const ranked = useMemo(() => itemPriority(survivor, items).items, [survivor, items]);
  /** Void items that would take something out of the build, and items a void item here would swallow. */
  const swaps = (item: Item) =>
    held.some((h) => h.item.corrupts.includes(item.name) || item.corrupts.includes(h.item.name));
  const next = ranked
    .filter((r) => r.tier !== "skip" && r.tier !== "low" && !countOf(held, r.item.slug) && !swaps(r.item))
    .slice(0, 6);
  if (!next.length) return null;
  return (
    <section>
      <h2 className="text-3xl">What to add next</h2>
      <p className="mt-1 max-w-prose text-mute">
        The highest items on{" "}
        <Link href={`/items?survivor=${survivor.slug}`} prefetch={false} className="text-ink underline underline-offset-4 hover:text-ember">
          our priority list for {survivor.name}
        </Link>{" "}
        that you don&apos;t have. The order is our opinion, not based on win rates.
      </p>
      <ul className="mt-3 border-t border-line">
        {next.map(({ item, reasons }) => (
          <li key={item.slug} style={tier(item)} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-start gap-x-4 border-b border-line py-3">
            <span className="tile">
              <ItemArt item={item} />
            </span>
            <div className="min-w-0">
              <h3 className="text-xl text-(--tier)">{item.name}</h3>
              <p className="mt-0.5 max-w-prose">{reasons[0]}</p>
            </div>
            <button className="chip" aria-label={`Add ${item.name}`} onClick={() => onAdd(item)}>
              Add
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ShareBuild() {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  return (
    <button
      className="btn"
      onClick={() =>
        navigator.clipboard.writeText(location.href).then(
          () => setStatus("copied"),
          () => setStatus("failed"),
        )
      }
    >
      <span aria-live="polite">
        {status === "copied" ? "Link copied" : status === "failed" ? "Copy it from the address bar" : "Copy build link"}
      </span>
    </button>
  );
}
