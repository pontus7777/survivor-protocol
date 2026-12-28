import Link from "next/link";

const tabs = [
  { href: "/runs", label: "Upload" },
  { href: "/runs/stats", label: "Your stats" },
  { href: "/runs/community", label: "Community" },
] as const;

export function RunTabs({ current }: { current: (typeof tabs)[number]["href"] }) {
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
