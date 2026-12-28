"use client";

import { useEffect, useState } from "react";

/** The run timer from the game's HUD, counting this visit instead of a run. */
const SEGMENT_SECONDS = 90;
const segments = [
  ["Easy", "#7fb56a"],
  ["Medium", "#a9b356"],
  ["Hard", "#cfa545"],
  ["Very Hard", "#d98a3c"],
  ["Insane", "#cf6237"],
  ["Impossible", "#b8453a"],
  ["I SEE YOU", "#94323a"],
  ["I'M COMING FOR YOU", "#6e2636"],
  ["HAHAHAHA", "#4a1c2e"],
] as const;

export function DifficultyClock() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const progress = Math.min(seconds / SEGMENT_SECONDS, segments.length - 0.01);
  const [label, color] = segments[Math.floor(progress)];
  return (
    <div aria-hidden className="order-last flex w-full items-center gap-3 border-t border-line py-1 font-label md:w-auto md:border-0 md:py-0">
      {/* A strip under the header on phones, a small meter in the corner on larger screens. */}
      <div className="flex grow items-center gap-3 md:block md:w-36 md:grow-0 lg:w-30 xl:w-36">
        <div className="relative h-4 grow overflow-hidden border border-line md:h-5">
          <div
            className="absolute inset-y-0 left-1/2 flex"
            style={{ transform: `translateX(${-progress * 72}px)` }}
          >
            {segments.map(([name, fill]) => (
              <span key={name} className="w-[72px] border-l border-black/50" style={{ background: fill }} />
            ))}
          </div>
          <span className="absolute inset-y-0 left-1/2 w-0.5 bg-ink" />
        </div>
        <p className="text-center text-sm leading-none font-semibold whitespace-nowrap md:mt-0.5 lg:text-xs xl:text-sm" style={{ color: `color-mix(in srgb, ${color} 65%, white)` }}>
          {label}
        </p>
      </div>
      <span className="font-display text-xl leading-none tabular-nums md:text-2xl">
        {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
      </span>
    </div>
  );
}
