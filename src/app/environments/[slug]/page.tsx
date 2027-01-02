import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtifactCodes, ArtifactSlabs } from "@/components/artifact-slabs";
import { EnvironmentText } from "@/components/environment-text";
import { ExpansionLabel } from "@/components/expansion-legend";
import { Pictures } from "@/components/pictures";
import { Spoiler } from "@/components/spoiler";
import { BreadcrumbData } from "@/components/structured-data";
import {
  artifacts,
  environmentDescription,
  environmentImage,
  environments,
  environmentTitle,
  getEnvironment,
  nextFrom,
  routes,
  sideExits,
  stageName,
  waysTo,
} from "@/lib/environments";
import { expansions, wikiUrl } from "@/lib/game";
import { earliestStage, getMonsterByName } from "@/lib/monsters";
import type { Environment, Monster } from "@/lib/types";

const groups: Record<Monster["group"], string> = { boss: "Bosses", tough: "Tough monsters", common: "Common monsters" };

export function generateStaticParams() {
  return environments.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/environments/[slug]">): Promise<Metadata> {
  const environment = getEnvironment((await params).slug);
  if (!environment) return {};
  return { title: environmentTitle(environment), description: environmentDescription(environment) };
}

export default async function EnvironmentPage({ params }: PageProps<"/environments/[slug]">) {
  const environment = getEnvironment((await params).slug);
  if (!environment) notFound();
  const { slug, name, subtitle, stage, expansion, about, finds, altars, monsters, monsterNote } = environment;
  const route = routes.find((r) => r.id === environment.path);
  const exits = sideExits(environment);
  const slabs = artifacts.filter((a) => a.places.some((p) => p.environment === slug));

  return (
    <article
      className="frame p-5 sm:p-8"
      style={{ "--tier": expansions[expansion].color } as React.CSSProperties}
    >
      <BreadcrumbData section="Stages" href="/environments" page={name} />
      <header className="grid items-center gap-x-8 gap-y-5 md:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={environmentImage(environment)}
          alt={`View of ${name} in Risk of Rain 2`}
          width={480}
          height={288}
          className="aspect-5/3 w-full border border-(--tier)/60 object-cover"
        />
        <div>
          <p className="flex flex-wrap items-center gap-x-4 font-label text-lg">
            <span>{stageName(stage)}</span>
            <ExpansionLabel id={expansion} />
          </p>
          <h1 className="mt-2 text-4xl text-(--tier) sm:text-5xl">{name}</h1>
          {subtitle && <p className="mt-1.5 text-mute">{subtitle}</p>}
          <p className="mt-4 text-lg leading-snug">{about}</p>
          {route && (
            <p className="mt-3">
              Part of{" "}
              <Link href={`/environments#${route.id}`} className="underline underline-offset-4 hover:text-ember">
                {route.name}
              </Link>
            </p>
          )}
        </div>
      </header>

      <Section title="How to get there">
        <LoopNote environment={environment} />
        <ul className="grid gap-x-10 gap-y-7 md:grid-cols-2">
          {waysTo(environment).map((way) => (
            <li key={way.title}>
              <h3 className="text-2xl">{way.title}</h3>
              {way.steps.length === 1 ? (
                <p className="mt-2">
                  <EnvironmentText text={way.steps[0]} />
                </p>
              ) : (
                <ol className="mt-2 space-y-2">
                  {way.steps.map((step, i) => (
                    <li key={i} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2">
                      <span className="font-display text-xl leading-6 text-(--tier)">{i + 1}</span>
                      <span>
                        <EnvironmentText text={step} />
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Where it leads">
        <p className="max-w-prose">
          <EnvironmentText text={nextFrom(environment)} />
        </p>
        {exits.length > 0 && (
          <>
            <h3 className="mt-5 text-2xl">Other ways out</h3>
            <dl className="mt-2 space-y-2">
              {exits.map((exit) => (
                <div key={exit.to} className="sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
                  <dt style={{ color: expansions[exit.expansion].color }}>
                    <EnvironmentText text={`[[${exit.to}]]`} />
                  </dt>
                  <dd>{exit.text}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </Section>

      {finds.length > 0 && (
        <Section title="Unique finds">
          <dl className="grid gap-x-10 gap-y-7 md:grid-cols-2">
            {finds.map((find) => (
              <div key={find.name} className={find.pictures.length > 2 ? "md:col-span-2" : undefined}>
                <dt className="font-display text-xl">{find.name}</dt>
                <dd className="mt-0.5">
                  {find.spoiler ? (
                    <Spoiler label="the artifact">
                      <EnvironmentText text={find.text} />
                    </Spoiler>
                  ) : (
                    <p className="max-w-prose">
                      <EnvironmentText text={find.text} />
                    </p>
                  )}
                  <Pictures pictures={find.pictures} about={`${find.name}, ${name}`} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {slabs.length > 0 && (
        <Section title="Artifact slabs">
          <Spoiler label={slabs.length > 1 ? "the artifacts" : "the artifact"}>
            <ArtifactSlabs artifacts={slabs} environment={slug} />
          </Spoiler>
        </Section>
      )}

      {slug === "bulwarks-ambry" && (
        <Section title="All artifact codes">
          <Spoiler label="all codes">
            <ArtifactCodes artifacts={artifacts} />
          </Spoiler>
        </Section>
      )}

      {altars && (
        <Section title="Newt Altars">
          {altars.note && <p className="max-w-prose">{altars.note}</p>}
          {altars.spots.length > 0 && (
            <>
              <p className="mt-1 text-mute">
                Each picture shows a possible spot. Most show it from far away and then up close.
              </p>
              <Pictures pictures={altars.spots} about={`Newt Altar, ${name}`} tall />
            </>
          )}
        </Section>
      )}

      <Section title="Monsters">
        {monsterNote && <p className="mb-4 max-w-prose">{monsterNote}</p>}
        <div className="space-y-6">
          {(Object.keys(groups) as Monster["group"][]).map((group) => (
            <Monsters
              key={group}
              title={groups[group]}
              monsters={monsters.filter((m) => m.group === group)}
              environment={environment}
            />
          ))}
        </div>
      </Section>

      <p className="mt-10 border-t border-line pt-5 text-mute">
        Facts and art from the{" "}
        <a className="text-ink underline underline-offset-4" href={wikiUrl(name)}>
          wiki page for {name}
        </a>
        .
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9 border-t border-line pt-6">
      <h2 className="mb-4 text-3xl">{title}</h2>
      {children}
    </section>
  );
}

/** Some environments turn into another one after you loop. */
function LoopNote({ environment: { loop } }: { environment: Environment }) {
  if (loop?.role !== "before") return null;
  const other = getEnvironment(loop.other);
  if (!other) return null;
  return (
    <p className="mb-5 max-w-prose">
      Only before you loop. After that, <EnvironmentText text={`[[${other.name}]]`} /> takes its place
      {loop.needs !== "base" && ` if you have ${expansions[loop.needs].name}`}.
    </p>
  );
}

function Monsters({
  title,
  monsters,
  environment,
}: {
  title: string;
  monsters: Monster[];
  environment: Environment;
}) {
  if (!monsters.length) return null;
  const earliest = earliestStage(environment);
  return (
    <div>
      <h3 className="mb-2 font-label text-lg text-mute">{title}</h3>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-x-2 gap-y-4">
        {monsters.map((m) => {
          const page = getMonsterByName(m.name);
          const picture = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/monsters/${monsterSlug(m.name)}.webp`}
                alt=""
                width={112}
                height={112}
                loading="lazy"
                className="mx-auto size-16 object-contain"
              />
              <span className="mt-1.5 block font-label text-base leading-tight">{m.name}</span>
            </>
          );
          return (
            <li key={m.name} className="text-center">
              {page ? (
                <Link href={`/monsters/${page.slug}`} prefetch={false} className="block hover:text-ember">
                  {picture}
                </Link>
              ) : (
                picture
              )}
              {m.expansion && (
                <span className="flex justify-center text-sm">
                  <ExpansionLabel id={m.expansion} short />
                </span>
              )}
              {m.stage > earliest && <span className="block text-sm text-mute">from stage {m.stage}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const monsterSlug = (name: string) =>
  name
    .toLowerCase()
    .replaceAll("'", "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
