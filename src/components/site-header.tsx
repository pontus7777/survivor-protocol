"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { type NavEntry, site } from "@/config/site";
import { DifficultyClock } from "./difficulty-clock";
import { openSearch } from "./site-search";

/** The phone menu, or the label of an open menu in the bar. */
type Open = string | null;
const phoneMenu = "phone";

export function SiteHeader() {
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Open>(null);

  useEffect(() => {
    if (!open) return;
    const onPress = (e: PointerEvent) => {
      if (!(e.target as Element).closest("[data-menu]")) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      header.current?.querySelector<HTMLElement>(`[data-opens="${open}"]`)?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
      className="relative z-20 border-b border-line bg-coal"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center px-4 sm:px-6 md:h-16 md:flex-nowrap md:gap-x-5 lg:gap-x-3 xl:gap-x-6">
        <Link
          href="/"
          onClick={() => setOpen(null)}
          className="mr-auto flex min-h-14 items-center font-display text-2xl leading-none whitespace-nowrap sm:text-3xl lg:mr-0"
        >
          {site.name}
        </Link>
        {/* The address of a run page isn't known until someone opens it. */}
        <Suspense fallback={<Nav path={null} open={open} setOpen={setOpen} />}>
          <CurrentNav open={open} setOpen={setOpen} />
        </Suspense>
        <button
          type="button"
          aria-label="Search the site"
          onClick={() => {
            setOpen(null);
            openSearch();
          }}
          className="flex size-11 items-center justify-center gap-2 text-ink hover:text-ember lg:h-10 lg:w-auto lg:min-w-0 lg:grow lg:justify-start lg:border lg:border-mute lg:bg-panel lg:px-3 lg:text-mute lg:hover:border-ink lg:hover:text-ink"
        >
          <Search aria-hidden className="size-6 shrink-0 lg:size-4.5" />
          <span className="hidden font-label text-lg lg:inline">Search</span>
          <kbd aria-hidden className="ml-auto hidden border border-line px-1.5 font-label text-sm xl:inline">
            /
          </kbd>
        </button>
        <button
          type="button"
          data-menu
          data-opens={phoneMenu}
          aria-expanded={open === phoneMenu}
          aria-controls="main-menu"
          onClick={() => setOpen(open === phoneMenu ? null : phoneMenu)}
          className="-mr-2 flex min-h-11 items-center gap-1.5 px-2 font-label text-lg font-medium hover:text-ember lg:hidden"
        >
          {open === phoneMenu ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
          Menu
        </button>
        <DifficultyClock />
      </div>
    </header>
  );
}

type NavProps = { open: Open; setOpen: (open: Open) => void };

const CurrentNav = (props: NavProps) => <Nav path={usePathname()} {...props} />;

const isUnder = (path: string | null, href?: string) => !!href && (path === href || !!path?.startsWith(`${href}/`));

/** A row of links on large screens. On smaller ones the same links drop down from the menu button. */
function Nav({ path, open, setOpen }: NavProps & { path: string | null }) {
  return (
    <nav
      id="main-menu"
      data-menu
      aria-label="Main"
      className={`${open === phoneMenu ? "" : "max-lg:hidden"} max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:max-h-[calc(100dvh-var(--header))] max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:border-y max-lg:border-line max-lg:bg-panel max-lg:px-4 max-lg:py-3 max-lg:shadow-[0_24px_40px_#000a] sm:max-lg:px-6`}
    >
      <ul className="grid grid-cols-2 gap-x-4 lg:flex">
        {site.nav.map((entry) =>
          entry.pages ? (
            <MenuGroup key={entry.label} entry={entry} path={path} open={open} setOpen={setOpen} />
          ) : (
            <li key={entry.label}>
              <Link
                href={entry.href}
                aria-current={isUnder(path, entry.href) ? "page" : undefined}
                onClick={() => setOpen(null)}
                className="flex min-h-12 items-center font-display text-2xl hover:text-ember aria-[current=page]:text-ember lg:min-h-16 lg:border-b-2 lg:border-transparent lg:px-2 lg:font-label lg:text-lg lg:font-medium lg:text-mute lg:hover:text-ink lg:aria-[current=page]:border-ember lg:aria-[current=page]:text-ink xl:px-3"
              >
                {entry.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

function MenuGroup({
  entry: { label, href, pages },
  path,
  open,
  setOpen,
}: NavProps & { entry: Extract<NavEntry, { pages: unknown[] }>; path: string | null }) {
  const active = isUnder(path, href) || pages.some((p) => isUnder(path, p.href));
  const id = `menu-${label.toLowerCase()}`;
  return (
    <li className="relative max-lg:mt-3 max-lg:border-t max-lg:border-line max-lg:pt-3">
      <p className="font-label text-lg leading-tight text-mute lg:hidden">{label}</p>
      <button
        type="button"
        data-opens={label}
        data-active={active || undefined}
        aria-expanded={open === label}
        aria-controls={id}
        onClick={() => setOpen(open === label ? null : label)}
        className="hidden min-h-16 items-center gap-1 border-b-2 border-transparent px-2 font-label text-lg font-medium text-mute hover:text-ink aria-expanded:text-ink data-active:border-ember data-active:text-ink lg:flex xl:px-3"
      >
        {label}
        <ChevronDown aria-hidden className={`size-4 ${open === label ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={id}
        className={`${open === label ? "" : "lg:hidden"} lg:absolute lg:top-full lg:left-0 lg:w-72 lg:border lg:border-line lg:bg-panel lg:p-1.5 lg:shadow-[0_24px_40px_#000a]`}
      >
        {pages.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              aria-current={path === p.href ? "page" : undefined}
              onClick={() => setOpen(null)}
              className="group flex min-h-12 flex-col justify-center lg:px-3 lg:py-2 lg:hover:bg-raised"
            >
              <span className="text-lg leading-tight group-hover:text-ember group-aria-[current=page]:text-ember">
                {p.label}
              </span>
              <span className="hidden leading-snug text-mute lg:block">{p.about}</span>
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}
