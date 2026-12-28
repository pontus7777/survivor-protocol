"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Shots in public/hero/flyover-*.mp4, by the second each one starts. Update these with the video. */
const shots = [
  { at: 0, name: "Titanic Plains" },
  { at: 5.1, name: "Siphoned Forest" },
  { at: 9.8, name: "Reformed Altar" },
  { at: 14.5, name: "Scorched Acres" },
  { at: 19.2, name: "Helminth Hatchery" },
  { at: 23.9, name: "Sky Meadow" },
];

export function Hero({ itemCount }: { itemCount: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState(shots[0].name);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) el.pause();
      else if (!stopped.current) el.play().catch(() => {});
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    stopped.current = !el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }

  return (
    <section className="relative isolate overflow-hidden bg-coal">
      <div className="absolute inset-0 -z-10 bg-[url(/hero/poster.webp)] bg-cover bg-center">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const now = e.currentTarget.currentTime;
            setStage(shots.findLast((s) => now >= s.at)?.name ?? shots[0].name);
          }}
          className={`size-full object-cover transition-opacity duration-700 ${started ? "" : "opacity-0"}`}
        >
          <source src="/hero/flyover-1080.mp4" type="video/mp4" media="(min-width: 900px)" />
          <source src="/hero/flyover-720.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-coal/80 via-coal/40 to-transparent to-65%" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-coal via-coal/60 via-45% to-transparent to-80% sm:via-coal/20 sm:via-30% sm:to-60%" />

      <div className="mx-auto flex min-h-[min(82svh,820px)] max-w-7xl flex-col justify-end px-4 pt-40 pb-8 sm:px-6 sm:pb-12">
        <h1 className="max-w-2xl text-5xl text-shadow-lg sm:text-7xl lg:text-8xl">
          Know what to pick before the timer turns red
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
          <div className="w-full max-w-lg">
            <p className="max-w-md text-lg text-shadow-md">
              Look up any item or survivor in Risk of Rain 2, including all four expansions.
            </p>
            <form action="/items" className="mt-6 flex">
              <input
                type="search"
                name="q"
                aria-label="Search items"
                placeholder={`Search ${itemCount} items`}
                className="h-12 min-w-0 grow border border-mute bg-coal/90 px-4 text-lg placeholder:text-mute"
              />
              <button className="btn">Search</button>
            </form>
          </div>
          <div className="flex items-center gap-4">
            <p key={stage} className="stage-name font-display text-3xl leading-none text-shadow-md">
              {stage}
            </p>
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? "Pause background video" : "Play background video"}
              className="grid size-11 place-items-center border border-ink/40 bg-coal/60 hover:border-ink"
            >
              {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
