import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnvironmentText } from "@/components/environment-text";
import { ExpansionLabel } from "@/components/expansion-legend";
import { ItemArt } from "@/components/item-art";
import { MonsterPicture } from "@/components/monster-browser";
import { Cooldown, EclipsePicker, HitDamage, LevelProvider, LevelSlider, StatRow } from "@/components/monster-level";
import { BreadcrumbData } from "@/components/structured-data";
import { getItems } from "@/lib/data";
import { effectKinds, effectSections } from "@/lib/effects";
import { stageName } from "@/lib/environments";
import { expansions, rarities, wikiUrl } from "@/lib/game";
import {
  earliestStage,
  getMonster,
  monsterDescription,
  monsterIcon,
  monsterKinds,
  monsters,
  monsterTitle,
  placesOf,
} from "@/lib/monsters";
import type { MonsterPage as MonsterData } from "@/lib/types";

const allEffects = effectSections.flatMap((s) => s.groups.flatMap((g) => g.effects));

export function generateStaticParams() {
  return monsters.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/monsters/[slug]">): Promise<Metadata> {
  const monster = getMonster((await params).slug);
  if (!monster) return {};
  return { title: monsterTitle(monster), description: monsterDescription(monster) };
}

export default async function MonsterPage({ params }: PageProps<"/monsters/[slug]">) {
  const monster = getMonster((await params).slug);
  if (!monster) notFound();
  const { name, title, kind, family, expansion, about, stats, forms, stagger, uniqueScaling } = monster;
  const drop = monster.drop && (await getItems()).find((i) => i.slug === monster.drop);
  const effects = monster.effects.flatMap((id) => allEffects.find((e) => e.id === id) ?? []);
  const relatives = family ? monsters.filter((m) => m.family === family && m !== monster) : [];

  return (
    <div
      className="mx-auto max-w-6xl px-4 pt-8 sm:px-6"
      style={{ "--tier": expansions[expansion].color } as React.CSSProperties}
    >
      <BreadcrumbData section="Monsters" href="/monsters" page={name} />
      <Link href="/monsters" className="inline-flex min-h-11 items-center text-mute hover:text-ink">
        ← All monsters
      </Link>
      <LevelProvider voidTeam={monster.voidTeam}>
        <header className="mt-2 grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <div className="max-w-xs self-start border border-(--tier)/60 md:max-w-none">
            <MonsterPicture monster={monster} alt={`${name} from Risk of Rain 2`} />
          </div>
          <div>
            <p className="flex flex-wrap items-center gap-x-4 font-label text-lg">
              <span>{monsterKinds[kind].one}</span>
              <ExpansionLabel id={expansion} />
            </p>
            <h1 className="mt-2 text-5xl text-(--tier) sm:text-6xl">{name}</h1>
            {title && <p className="mt-1.5 text-lg text-mute">{title}</p>}
            <p className="mt-4 max-w-prose text-lg leading-snug">
              <EnvironmentText text={about} />
            </p>
            {stats && (
              <div className="mt-6 space-y-5 bg-panel p-5">
                <LevelSlider />
                <EclipsePicker />
                <StatRow stats={stats} name={forms.length ? firstForm(monster) : undefined} />
                {forms.map((f) => (
                  <StatRow key={f.name} name={f.name} stats={f.stats} />
                ))}
                {uniqueScaling && (
                  <p className="text-mute">
                    This boss gets extra health the longer a run lasts and the more players there are, so expect more
                    than this.
                  </p>
                )}
                {stagger && <p>One hit for more than {stagger}% of its health interrupts it.</p>}
              </div>
            )}
          </div>
        </header>

        <Section title={`How to beat ${name}`}>
          <ul className="grid gap-3 md:grid-cols-2">
            {monster.beat.map((tip) => (
              <li key={tip} className="border-l-4 border-(--tier) bg-panel px-4 py-3.5">
                <EnvironmentText text={tip} />
              </li>
            ))}
          </ul>
        </Section>

        {monster.eclipse.length > 0 && (
          <Section title="On Eclipse">
            <ul className="grid gap-3 md:grid-cols-2">
              {monster.eclipse.map(({ level, text }) => (
                <li key={text} className="bg-panel px-4 py-3.5">
                  <span className="font-label text-lg text-(--tier)">
                    {level === 1 ? "Every Eclipse level" : `Eclipse ${level} and up`}
                  </span>
                  <span className="block">
                    <EnvironmentText text={text} />
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section
          title="Attacks"
          note={
            stats ? "Damage of one hit at the level you picked above, before your armor. Elites hit harder." : undefined
          }
        >
          <ul className="grid gap-3 md:grid-cols-2">
            {monster.attacks.map((a) => {
              const from = forms.find((f) => f.name === a.form)?.stats ?? stats;
              return (
                <li key={a.name} className="bg-panel p-4 sm:p-5">
                  <h3 className="text-2xl">{a.name}</h3>
                  {from && a.hits.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                      {a.hits.map((h) => (
                        <li key={`${h.percent}${h.note}`} className="font-label text-lg leading-tight text-mute">
                          <span className="font-display text-2xl text-(--tier)">
                            <HitDamage stats={from} percent={h.percent} />
                          </span>{" "}
                          {h.note ?? "damage"}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 max-w-prose">
                    <EnvironmentText text={a.text} />
                  </p>
                  {a.cooldown && (
                    <p className="mt-2 text-mute">
                      Cooldown: <Cooldown seconds={a.cooldown} />
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      </LevelProvider>

      <Places monster={monster} />

      {effects.length > 0 && (
        <Section title="Status effects in this fight">
          <ul className="grid gap-3 md:grid-cols-2">
            {effects.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/status-effects#${e.id}`}
                  prefetch={false}
                  className="group flex h-full items-center gap-4 bg-panel p-4 hover:bg-raised"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={e.icons[0].image} alt="" loading="lazy" className="size-11 shrink-0 object-contain" />
                  <span>
                    <span className="font-display text-xl leading-tight" style={{ color: effectKinds[e.kind].color }}>
                      {e.name}
                    </span>
                    <span className="block">{e.what}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {drop && (
        <Section title="Boss item">
          <Link
            href={`/items/${drop.slug}`}
            className="flex max-w-xl items-center gap-4 bg-panel p-4 hover:bg-raised"
            style={{ "--tier": rarities[drop.rarity].color } as React.CSSProperties}
          >
            <span className="tile w-20 shrink-0">
              <ItemArt item={drop} />
            </span>
            <span>
              <span className="font-display text-2xl text-(--tier)">{drop.name}</span>
              <span className="block">
                {monster.slug === "aurelionite"
                  ? "Everyone gets one when she dies."
                  : "15% chance to replace the uncommon item when this is the teleporter boss."}
              </span>
            </span>
          </Link>
        </Section>
      )}

      {relatives.length > 0 && (
        <Section title={`Other ${family} monsters`}>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
            {relatives.map((m) => (
              <li key={m.slug}>
                <Link href={`/monsters/${m.slug}`} prefetch={false} className="group block py-2 text-center hover:text-ember">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={monsterIcon(m)} alt="" width={112} height={112} loading="lazy" className="mx-auto size-16 object-contain" />
                  <span className="mt-1.5 block font-label text-base leading-tight">{m.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {monster.doubts.length > 0 && (
        <Section title="Could be wrong" note="We aren't sure about these details, and we haven't tested them in the game.">
          <ul className="space-y-3">
            {monster.doubts.map((d) => (
              <li key={d.question} className="bg-panel p-4 sm:p-5">
                <h3 className="font-label text-xl leading-snug font-medium">{d.question}</h3>
                <p className="mt-1 max-w-prose text-ink/80">{d.why}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <p className="mt-12 text-mute">
        Facts and art from the{" "}
        <a className="text-ink underline underline-offset-4" href={wikiUrl(monster.wiki)}>
          wiki page for {name}
        </a>
        .
      </p>
    </div>
  );
}

/** The heading for the main stats, when other phases or versions are listed below them. */
function firstForm({ name, forms }: MonsterData) {
  const next = forms.find((f) => f.name.startsWith("Phase"))?.name;
  if (!next) return name;
  // Mithrix fights with the same stats in phase 3, and sits out phase 2.
  return next === "Phase 4" ? "Phases 1 and 3" : "Phase 1";
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-4xl">{title}</h2>
      {note && <p className="mt-1.5 max-w-prose text-mute">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Places({ monster }: { monster: MonsterData }) {
  const places = placesOf(monster);
  const { where, familyEvent } = monster;
  return (
    <Section title="Where it spawns">
      {where && (
        <p className="mb-4 max-w-prose">
          <EnvironmentText text={where} />
        </p>
      )}
      {places.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {places.map(({ environment: e, entry }) => (
            <li key={e.slug} style={{ "--tier": expansions[e.expansion].color } as React.CSSProperties}>
              <Link
                href={`/environments/${e.slug}`}
                prefetch={false}
                className="group block h-full border border-(--tier)/45 bg-panel hover:border-(--tier)"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/environments/small/${e.slug}.webp`}
                  alt=""
                  width={300}
                  height={180}
                  loading="lazy"
                  className="aspect-5/3 w-full object-cover opacity-85 group-hover:opacity-100"
                />
                <span className="block px-2.5 pt-2 font-label text-lg leading-tight font-medium text-(--tier)">
                  {e.name}
                </span>
                <span className="block px-2.5 pb-2 text-sm text-mute">
                  {stageName(e.stage)}
                  {entry.stage > earliestStage(e) && `, from stage ${entry.stage} of a run`}
                </span>
                {entry.expansion && entry.expansion !== e.expansion && (
                  <span className="block px-2.5 pb-2 text-sm">
                    <ExpansionLabel id={entry.expansion} short />
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {familyEvent && (
        <p className="mt-4 max-w-prose">
          A rare {familyEvent.name} family event can bring it to other stages, {familyEvent.when}.
        </p>
      )}
    </Section>
  );
}
