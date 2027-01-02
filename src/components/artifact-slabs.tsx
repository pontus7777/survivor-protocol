import Link from "next/link";
import { getEnvironment } from "@/lib/environments";
import { expansions } from "@/lib/game";
import type { Artifact, ArtifactShape } from "@/lib/types";
import { EnvironmentText } from "./environment-text";
import { ExpansionLabel } from "./expansion-legend";
import { Pictures } from "./pictures";

const shapes: Record<ArtifactShape, React.ReactNode> = {
  square: <rect x="4" y="4" width="16" height="16" />,
  circle: <circle cx="12" cy="12" r="8.5" />,
  triangle: <path d="M12 3.5 21 20H3Z" />,
  diamond: <path d="M12 2.5 21 12l-9 9.5L3 12Z" />,
};

/** The code the way it looks on the slab and on the switches, in three rows of three. */
function Code({ code }: { code: ArtifactShape[] }) {
  const rows = [0, 3, 6].map((i) => code.slice(i, i + 3).join(", "));
  return (
    <div
      role="img"
      aria-label={`Code, row by row: ${rows.join("; ")}`}
      className="grid w-fit shrink-0 grid-cols-3 gap-1.5 border border-line bg-coal p-2.5"
    >
      {code.map((shape, i) => (
        <svg key={i} viewBox="0 0 24 24" className="size-6 fill-[#e9c6ea]">
          {shapes[shape]}
        </svg>
      ))}
    </div>
  );
}

function Icon({ slug }: { slug: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/artifacts/${slug}.webp`} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 object-contain" />;
}

/** The slabs that can be found in one environment. */
export function ArtifactSlabs({ artifacts, environment }: { artifacts: Artifact[]; environment: string }) {
  return (
    <>
      <ul className="space-y-8">
        {artifacts.map((artifact) => {
          const here = artifact.places.filter((p) => p.environment === environment);
          return (
            <li key={artifact.slug} className="grid gap-x-10 gap-y-3 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-3">
                  <Icon slug={artifact.slug} />
                  <h3 className="text-2xl">{artifact.name}</h3>
                </div>
                <p className="mt-2">{artifact.effect}</p>
                <div className="mt-3 flex items-start gap-4">
                  <Code code={artifact.code} />
                  <div className="space-y-2">
                    {here.map((place) => (
                      <p key={place.where}>
                        <EnvironmentText text={place.where} />
                      </p>
                    ))}
                  </div>
                </div>
              </div>
              <Pictures
                about={`Artifact slab, ${getEnvironment(environment)?.name}`}
                pictures={here.flatMap((p, i) =>
                  p.picture
                    ? [{ src: p.picture, caption: here.length > 1 ? ["Top half", "Bottom half"][i] : "Where to find it" }]
                    : [],
                )}
              />
            </li>
          );
        })}
      </ul>
      <p className="mt-6 max-w-prose text-mute">
        You don&apos;t need to see a slab to use its code. Enter it at the Compound Generator on{" "}
        <EnvironmentText text="[[Sky Meadow]] or [[Helminth Hatchery]]" />, then win the fight in{" "}
        <EnvironmentText text="[[Bulwark's Ambry]]" />.
      </p>
    </>
  );
}

/** Every code in one list, with links to where the slabs are. */
export function ArtifactCodes({ artifacts }: { artifacts: Artifact[] }) {
  return (
    <>
      <p className="mb-5 max-w-prose">
        Set the nine switches on the Compound Generator to match. Artifact of Rebirth has no code. You unlock it in{" "}
        <EnvironmentText text="[[Prime Meridian]]" />.
      </p>
      <ul className="grid gap-x-10 gap-y-7 md:grid-cols-2">
        {artifacts.map((artifact) => (
          <li key={artifact.slug} className="flex items-start gap-4">
            <Code code={artifact.code} />
            <div>
              <h3 className="text-xl">{artifact.name}</h3>
              {artifact.expansion !== "base" && <ExpansionLabel id={artifact.expansion} />}
              <p className="mt-0.5 leading-snug">{artifact.effect}</p>
              <p className="mt-1 text-mute">
                Slab:{" "}
                {[...new Set(artifact.places.map((p) => p.environment))].map((slug, i) => {
                  const place = slug && getEnvironment(slug);
                  if (!place) return "the settings screen, half hidden behind the bush";
                  return (
                    <span key={slug}>
                      {i > 0 && " and "}
                      <Link
                        href={`/environments/${slug}`}
                        prefetch={false}
                        className="underline underline-offset-4 hover:text-ember"
                        style={{ color: expansions[place.expansion].color }}
                      >
                        {place.name}
                      </Link>
                    </span>
                  );
                })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
