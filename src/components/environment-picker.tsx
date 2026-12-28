"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { stageIds, stages } from "@/lib/environment-stages";
import { expansions } from "@/lib/game";
import type { Environment } from "@/lib/types";
import { ExpansionLegend } from "./expansion-legend";
import { fold } from "./item-browser";

type Entry = Pick<Environment, "slug" | "name" | "stage" | "expansion">;

/** The address decides which environment is selected. */
export function EnvironmentPicker({ environments }: { environments: Entry[] }) {
  return <Picker environments={environments} slug={useSelectedLayoutSegment()} />;
}

/** Every environment as a picture, sorted by where in a run it comes up. */
export function Picker({ environments, slug }: { environments: Entry[]; slug: string | null }) {
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const needle = fold(query.trim());
  const shown = environments.filter((e) => fold(e.name).includes(needle));

  // Brings the selected picture into view without moving the page itself.
  useEffect(() => {
    const box = list.current;
    const tile = box?.querySelector<HTMLElement>("[aria-current=page]");
    if (!box || !tile) return;
    const [outer, inner] = [box.getBoundingClientRect(), tile.getBoundingClientRect()];
    if (inner.top < outer.top || inner.bottom > outer.bottom) {
      box.scrollTop += inner.top - outer.top - (outer.height - inner.height) / 2;
    }
  }, [slug]);

  return (
    <nav aria-label="Environments" className="frame flex flex-col p-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)]">
      <input
        type="search"
        aria-label="Find an environment"
        placeholder="Find an environment"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-12 w-full shrink-0 border border-line bg-coal px-3 text-lg placeholder:text-mute"
      />
      <ExpansionLegend short label="Expansion colors" className="mt-3 shrink-0 justify-between gap-x-2! text-sm" />
      <div ref={list} className="relative mt-3 -mr-2 max-h-72 min-h-0 overflow-y-auto pr-2 lg:max-h-none">
        {shown.length === 0 && <p className="py-2 text-mute">No environment has that name.</p>}
        {stageIds.map((id) => {
          const group = shown.filter((e) => e.stage === id);
          if (!group.length) return null;
          return (
            <section key={id} className="mb-4">
              <h2 className="mb-1.5 font-label text-lg leading-tight font-medium text-mute">{stages[id]}</h2>
              <ul className="grid grid-cols-2 gap-2">
                {group.map((e) => (
                  <li key={e.slug} style={{ "--tier": expansions[e.expansion].color } as React.CSSProperties}>
                    <Link
                      href={`/environments/${e.slug}`}
                      scroll={false}
                      prefetch={false}
                      aria-current={e.slug === slug ? "page" : undefined}
                      className="group block h-full border border-(--tier)/45 bg-coal hover:border-(--tier) aria-[current=page]:border-(--tier) aria-[current=page]:shadow-[inset_0_0_0_1px_var(--tier)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/environments/small/${e.slug}.webp`}
                        alt=""
                        width={300}
                        height={180}
                        loading="lazy"
                        className="aspect-5/3 w-full object-cover opacity-80 group-hover:opacity-100 group-aria-[current=page]:opacity-100"
                      />
                      <span className="block px-2 py-1.5 font-label text-base leading-tight font-medium text-(--tier)">
                        {e.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </nav>
  );
}
