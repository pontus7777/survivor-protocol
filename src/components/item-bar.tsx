"use client";

import { ArrowUp, SlidersHorizontal } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";

/** A part of the list that the bar can jump to. The element it leads to has the same id in data-jump. */
export interface Section {
  id: string;
  label: string;
  color?: string;
}

const findSection = (list: HTMLElement | null, id: string) =>
  list?.querySelector<HTMLElement>(`[data-jump="${id}"]`);

/** Search, filters and jump buttons that stay on screen while the list below scrolls. */
export function ItemBar({
  bar,
  list,
  sections,
  query,
  onQuery,
  filterCount,
  resultCount,
  filters,
  noun = "item",
  placeholder = "Search by name or effect",
}: {
  bar: RefObject<HTMLDivElement | null>;
  list: RefObject<HTMLDivElement | null>;
  sections: Section[];
  query: string;
  onQuery: (query: string) => void;
  /** How many filters are on. */
  filterCount: number;
  resultCount: number;
  filters: React.ReactNode;
  /** What the list holds, in the singular. */
  noun?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const filterBox = useRef<HTMLDivElement>(null);
  const filterButton = useRef<HTMLButtonElement>(null);
  const jumps = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (!bar.current) return;
      const { top, bottom } = bar.current.getBoundingClientRect();
      setStuck(top <= 0);
      const passed = sections.filter(
        ({ id }) => (findSection(list.current, id)?.getBoundingClientRect().top ?? Infinity) <= bottom + 40,
      );
      setCurrent(passed.at(-1)?.id ?? null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [bar, list, sections]);

  // On a phone the buttons don't all fit, so keep the current one in view.
  useEffect(() => {
    const row = jumps.current;
    const button = row?.querySelector<HTMLElement>("[aria-current]");
    if (row) row.scrollTo({ left: button ? button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2 : 0 });
  }, [current]);

  useEffect(() => {
    if (!open) return;
    const onPress = (e: PointerEvent) => {
      if (!filterBox.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      filterButton.current?.focus();
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const jump = (id: string) => {
    const target = findSection(list.current, id);
    if (!target || !bar.current) return;
    const folded = target.querySelector("details");
    if (folded) folded.open = true;
    target.focus({ preventScroll: true });
    window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - bar.current.offsetHeight - 12 });
  };

  return (
    <div ref={bar} className="sticky top-0 z-10 -mx-4 border-b border-line bg-coal px-4 pt-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      <div className="flex gap-2">
        <input
          type="search"
          aria-label={`Search ${noun}s`}
          placeholder={placeholder}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          className="h-11 min-w-0 grow border border-line bg-panel px-4 text-lg placeholder:text-mute"
        />
        <div ref={filterBox}>
          <button
            ref={filterButton}
            type="button"
            className="chip flex h-11 items-center gap-2"
            aria-expanded={open}
            aria-controls="item-filters"
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal aria-hidden className="size-4.5" />
            Filters
            {filterCount > 0 && (
              <span className="bg-ember px-1.5 leading-snug text-coal">
                {filterCount}
                <span className="sr-only"> on</span>
              </span>
            )}
          </button>
          <div
            id="item-filters"
            hidden={!open}
            className="absolute inset-x-4 top-full max-h-[calc(100dvh-8rem)] space-y-4 overflow-y-auto overscroll-contain border border-line bg-panel p-4 shadow-[0_24px_40px_#000a] sm:inset-x-6 lg:inset-x-0"
          >
            {filters}
            <button type="button" className="btn w-full sm:w-auto" onClick={() => setOpen(false)}>
              Show {resultCount} {resultCount === 1 ? noun : `${noun}s`}
            </button>
          </div>
        </div>
        {stuck && (
          <button
            type="button"
            aria-label="Back to top"
            title="Back to top"
            className="chip grid size-11 shrink-0 place-items-center px-0"
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <ArrowUp aria-hidden className="size-5" />
          </button>
        )}
      </div>
      <div
        ref={jumps}
        role="group"
        aria-label="Jump to"
        className="relative -mx-4 flex min-h-11 overflow-x-auto px-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {sections.map(({ id, label, color }) => (
          <button
            key={id}
            type="button"
            aria-current={id === current || undefined}
            onClick={() => jump(id)}
            style={{ "--jump": color ?? "var(--color-ink)" } as React.CSSProperties}
            className="min-h-11 shrink-0 border-b-2 border-transparent px-2 font-label text-base font-medium whitespace-nowrap text-(--jump) -outline-offset-2 hover:border-line aria-[current]:border-(--jump)"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
