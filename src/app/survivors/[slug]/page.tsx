import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BestItems } from "@/components/best-items";
import { PageTop } from "@/components/page-top";
import { SkillIcon, SkillText } from "@/components/skill-text";
import { BreadcrumbData } from "@/components/structured-data";
import keywordData from "@/data/keywords.json";
import { details, getItems, getSurvivors } from "@/lib/data";
import { round, statsAtLevel, wikiUrl } from "@/lib/game";
import { keywordsIn } from "@/lib/skill-text";
import type { Skill } from "@/lib/types";

const levels = [1, 5, 10, 15, 20, 25, 30];
const keywords: Record<string, string> = keywordData;

export async function generateStaticParams() {
  return (await getSurvivors()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/survivors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const survivor = (await getSurvivors()).find((s) => s.slug === slug);
  if (!survivor) return {};
  return {
    title: `${survivor.name} - Best Items, Skills and Stats in Risk of Rain 2`,
    description: `The best items for ${survivor.name} in Risk of Rain 2 (RoR2) and how many to stack, plus every skill, skin and unlock.`,
  };
}

export default async function SurvivorPage({ params }: PageProps<"/survivors/[slug]">) {
  const { slug } = await params;
  const survivor = (await getSurvivors()).find((s) => s.slug === slug);
  if (!survivor) notFound();
  const { slots, skins } = details[slug];
  const growth = levels.map((l) => statsAtLevel(survivor, l));
  // Slots that offer the same skills, such as MUL-T's two primaries, are listed once.
  const seen = new Set<string>();
  const groups = slots
    .map((s) => ({ ...s, skills: s.skills.filter((k) => !seen.has(k.name) && seen.add(k.name)) }))
    .filter((s) => s.skills.length);

  return (
    <>
      <PageTop />
      <BreadcrumbData section="Survivors" href="/survivors" page={survivor.name} />
      <article className="space-y-14">
        <BestItems survivor={survivor} items={await getItems()} />

        <section>
          <h2 className="mb-5 text-4xl">All of {survivor.name}&apos;s skills</h2>
          {groups.map(({ slot, skills }) => (
            <div key={slot} className="grid gap-x-8 border-t border-line py-6 md:grid-cols-[9rem_minmax(0,1fr)]">
              <h3 className="mb-3 text-2xl text-mute">{slot.replace(/^First beacon$/, "Beacons")}</h3>
              <ul className="space-y-7">
                {skills.map((skill) => (
                  <li key={skill.name}>
                    <SkillEntry skill={skill} />
                    {skill.forms && (
                      <ul className="mt-4 space-y-4 border-l-2 border-line pl-4 sm:ml-7">
                        {skill.forms.map((form) => (
                          <li key={form.name}>
                            <SkillEntry skill={form} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <Keywords skill={skill} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-5 text-4xl">Stats by level</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-xl text-left">
              <thead className="font-label text-base text-mute">
                <tr className="border-b border-line">
                  <th className="py-2 pr-4 font-medium">Level</th>
                  {levels.map((l) => (
                    <th key={l} className="py-2 pr-4 font-medium">
                      {l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["health", "regen", "damage"] as const).map((key) => (
                  <tr key={key} className="border-b border-line tabular-nums">
                    <th scope="row" className="py-2.5 pr-4 font-normal">
                      {{ health: "Health", regen: "Health regen (hp/s)", damage: "Damage" }[key]}
                    </th>
                    {growth.map((g, i) => (
                      <td key={i} className="py-2.5 pr-4">
                        {round(g[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-mute">
            Armor ({survivor.armor}) and move speed ({survivor.speed} m/s) don&apos;t change with level.
          </p>
        </section>

        {skins.length > 1 && (
          <section>
            <h2 className="mb-5 text-4xl">Skins</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {skins.map((s) => (
                <li key={s.name} className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {s.icon && <img src={s.icon} alt="" className="size-12 shrink-0" />}
                  <div>
                    <h3 className="text-xl">{s.name}</h3>
                    <p className="text-mute">
                      {s.unlock?.how ?? (s.name === "Default" ? "Available from the start." : "We don't have the unlock for this one yet.")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-mute">
          Facts and art from the{" "}
          <a className="text-ink underline underline-offset-4" href={wikiUrl(survivor.name)}>
            wiki page for {survivor.name}
          </a>
          .
        </p>
      </article>
    </>
  );
}

function SkillEntry({ skill }: { skill: Skill }) {
  const facts = [
    ["Cooldown", skill.cooldown],
    ["Proc coefficient", skill.proc],
  ].filter(([, value]) => value);
  return (
    <div className="flex gap-4">
      <SkillIcon skill={skill} />
      <div className="max-w-prose min-w-0">
        <h4 className="font-display text-2xl leading-none">{skill.name}</h4>
        <p className="mt-1.5 text-lg leading-snug">
          <SkillText skill={skill} />
        </p>
        {facts.length > 0 && (
          <dl className="mt-1.5 flex flex-wrap gap-x-6">
            {facts.map(([term, value]) => (
              <div key={term} className="flex gap-1.5">
                <dt className="text-mute">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {skill.unlock && (
          <p className="mt-1.5">
            <span className="text-mute">Unlock with {skill.unlock.name}:</span> {skill.unlock.how}
          </p>
        )}
        {skill.corrected && (
          <p className="mt-1.5 text-mute">The game&apos;s own text has a wrong number here. This is the real one.</p>
        )}
      </div>
    </div>
  );
}

function Keywords({ skill }: { skill: Skill }) {
  const known = keywordsIn(skill).filter((k) => keywords[k]);
  if (!known.length) return null;
  return (
    <dl className="mt-3 max-w-prose space-y-1 sm:ml-18">
      {known.map((k) => (
        <div key={k}>
          <dt className="inline font-medium">{k}: </dt>
          <dd className="inline text-mute">{keywords[k]}</dd>
        </div>
      ))}
    </dl>
  );
}
