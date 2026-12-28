"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { site } from "@/config/site";
import { DifficultyClock } from "./difficulty-clock";

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-line bg-coal">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 px-4 lg:gap-x-4 xl:gap-x-8 sm:px-6">
        <Link href="/" className="py-3 font-display text-2xl leading-none sm:text-3xl">
          {site.name}
        </Link>
        <DifficultyClock />
        {/* The address of a run page isn't known until someone opens it. */}
        <Suspense fallback={<Nav path={null} />}>
          <CurrentNav />
        </Suspense>
      </div>
    </header>
  );
}

const CurrentNav = () => <Nav path={usePathname()} />;

function Nav({ path }: { path: string | null }) {
  return (
    <nav
      aria-label="Main"
      className="-mx-4 flex w-[calc(100%+2rem)] flex-wrap border-t border-line px-2 lg:order-none lg:mx-0 lg:w-auto lg:border-0 lg:px-0"
    >
      {site.nav.map(({ href, label }) => {
        const active = href === "/" ? path === "/" : path?.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 grow basis-1/3 items-center justify-center border-b-2 border-transparent px-2 font-label text-lg font-medium text-mute hover:text-ink aria-[current=page]:border-ember aria-[current=page]:text-ink sm:grow-0 sm:basis-auto md:px-3 lg:min-h-16 lg:px-1.25 lg:text-base xl:px-3 xl:text-lg"
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
