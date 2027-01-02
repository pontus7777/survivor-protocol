import type { Metadata } from "next";
import Link from "next/link";
import { EnvironmentText } from "@/components/environment-text";
import { ExpansionLabel } from "@/components/expansion-legend";
import { environments, getEnvironment, isNormalStage, routes } from "@/lib/environments";
import { expansions } from "@/lib/game";
import type { Environment } from "@/lib/types";

export const metadata: Metadata = {
  title: "Risk of Rain 2 Environments: Every Stage and How to Get There",
  description:
    "Every Risk of Rain 2 (RoR2) stage, hidden realm and side path, including all four expansions, and how to reach each one.",
};

export default function EnvironmentsPage() {
  return (
    <>
      <div className="mb-8 max-w-2xl">
        <h1 className="text-5xl sm:text-6xl">Stages</h1>
        <p className="mt-3 text-lg text-mute">
          Every place a Risk of Rain 2 run can take you, and how to get there. Pick an environment to see every way in, its Newt Altars,
          secrets and monsters.
        </p>
      </div>
      <div className="space-y-6">
        {routes.map((route) => (
          <section
            key={route.id}
            id={route.id}
            className="frame scroll-mt-4 p-5 sm:p-8"
            style={{ "--tier": expansions[route.expansion].color } as React.CSSProperties}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="text-3xl text-(--tier)">{route.name}</h2>
              <ExpansionLabel id={route.expansion} />
            </div>
            <p className="mt-3 max-w-prose">
              <EnvironmentText text={route.intro} />
            </p>
            <ol className="mt-6">
              {route.stops.map((stop, i) => (
                <li
                  key={i}
                  className="relative grid gap-x-6 gap-y-1 border-l-2 border-(--tier)/50 pb-6 pl-6 last:border-transparent last:pb-0 sm:grid-cols-[7rem_minmax(0,1fr)]"
                >
                  <span aria-hidden className="absolute top-1.5 -left-[7px] size-3 rotate-45 bg-(--tier)" />
                  <p className="font-label text-lg leading-tight text-mute">{stop.label}</p>
                  <div>
                    <Places
                      places={
                        stop.places?.flatMap((slug) => getEnvironment(slug) ?? []) ??
                        environments.filter((e) => e.stage === stop.stage && isNormalStage(e))
                      }
                    />
                    {stop.text && (
                      <p className="mt-1.5 max-w-prose">
                        <EnvironmentText text={stop.text} />
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}

function Places({ places }: { places: Environment[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5">
      {places.map((e) => (
        <li key={e.slug}>
          <Link
            href={`/environments/${e.slug}`}
            prefetch={false}
            className="inline-block py-0.5 font-display text-xl leading-tight hover:underline"
            style={{ color: expansions[e.expansion].color }}
          >
            {e.name}
          </Link>
          {e.loop?.role === "after" && <span className="ml-1.5 text-mute">after looping</span>}
        </li>
      ))}
    </ul>
  );
}
