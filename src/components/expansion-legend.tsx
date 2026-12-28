import { expansionIds, expansions } from "@/lib/game";
import type { ExpansionId } from "@/lib/types";

/** An expansion's logo and name in its color. The base game gets a plain square. */
export function ExpansionLabel({ id }: { id: ExpansionId }) {
  const { name, color, icon } = expansions[id];
  return (
    <span className="inline-flex items-center gap-1.5 font-label font-medium" style={{ color }}>
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" className="size-5 object-contain" />
      ) : (
        <span aria-hidden className="mx-1 size-3" style={{ background: color }} />
      )}
      {name}
    </span>
  );
}

export function ExpansionLegend({ className = "" }: { className?: string }) {
  return (
    <ul aria-label="Survivor colors" className={`flex flex-wrap gap-x-4 gap-y-1 ${className}`}>
      {expansionIds.map((id) => (
        <li key={id}>
          <ExpansionLabel id={id} />
        </li>
      ))}
    </ul>
  );
}
