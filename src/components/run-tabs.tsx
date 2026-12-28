import Link from "next/link";
import { site } from "@/config/site";

const tabs = site.nav.find((entry) => entry.href === "/runs")?.pages ?? [];

export function RunTabs({ current }: { current: "/runs" | "/runs/stats" | "/runs/community" }) {
  return (
    <nav aria-label="Runs" className="-mb-2 flex gap-1.5 pt-8">
      {tabs.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className="chip inline-flex items-center aria-[current=page]:border-ember aria-[current=page]:text-ember"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
