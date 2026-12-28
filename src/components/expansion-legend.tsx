import { expansionIds, expansions } from "@/lib/game";
import type { ExpansionId } from "@/lib/types";

/** An expansion's logo and name in its color. The base game gets a plain square. */
export function ExpansionLabel({ id, short }: { id: ExpansionId; short?: boolean }) {
  const { name, short: shortName, color, icon } = expansions[id];
  return (
    <span className="inline-flex items-center gap-1.5 font-label font-medium" style={{ color }} title={short ? name : undefined}>
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" className={`object-contain ${short ? "size-4" : "size-5"}`} />
      ) : (
        <span aria-hidden className="mx-1 size-3" style={{ background: color }} />
      )}
      {short ? shortName : name}
    </span>
  );
}

export function ExpansionLegend({
  className = "",
  short,
  label = "Survivor colors",
}: {
  className?: string;
  short?: boolean;
  label?: string;
}) {
  return (
    <ul aria-label={label} className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {expansionIds.map((id) => (
        <li key={id}>
          <ExpansionLabel id={id} short={short} />
        </li>
      ))}
    </ul>
  );
}
