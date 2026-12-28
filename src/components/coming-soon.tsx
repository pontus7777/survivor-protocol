import Link from "next/link";
import { PageTitle } from "./page-title";

export function ComingSoon({
  title,
  intro,
  plans,
  link,
}: {
  title: string;
  intro: string;
  plans: [string, string][];
  link: { href: string; label: string };
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <PageTitle title={title}>{intro}</PageTitle>
      <h2 className="mb-3 text-3xl">What will be here</h2>
      <dl className="frame mb-8 divide-y divide-line px-6 py-2">
        {plans.map(([term, text]) => (
          <div key={term} className="grid gap-1 py-4 md:grid-cols-[16rem_1fr]">
            <dt className="text-lg font-medium">{term}</dt>
            <dd className="text-mute">{text}</dd>
          </div>
        ))}
      </dl>
      <Link href={link.href} className="btn">
        {link.label}
      </Link>
    </div>
  );
}
