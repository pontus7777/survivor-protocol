import type { Item } from "@/lib/types";

/** Text colors follow the game: what a number does decides its color. */
const marks: Record<string, { label: string; className: string }> = {
  damage: { label: "Damage", className: "text-[#f2c94c]" },
  healing: { label: "Healing and defense", className: "text-[#8ee05f]" },
  utility: { label: "Utility", className: "text-[#7cc4f5]" },
  danger: { label: "Health limits and drawbacks", className: "text-[#ff8575]" },
  void: { label: "Void", className: "text-[#ee96d6]" },
  hallowed: { label: "Hallowed", className: "text-[#7fd9c4]" },
  boss: { label: "Boss", className: "text-[#f2d53c]" },
  lunar: { label: "Lunar", className: "text-[#8bbcff]" },
  stack: { label: "Each extra copy", className: "text-mute" },
};

/** Splits "deals <damage>80%</damage> damage" into pieces. Marks never nest. */
function parse(markup: string) {
  return [...markup.matchAll(/<([a-z]+)>([^<]*)<\/\1>|[^<]+/g)].map((m) => ({
    mark: m[1] as string | undefined,
    text: m[2] ?? m[0],
  }));
}

/** The item's effect with its key numbers colored. With `legend`, also says what the colors mean. */
export function ItemDescription({
  item,
  className,
  legend,
}: {
  item: Pick<Item, "description" | "descriptionMarkup">;
  className?: string;
  legend?: boolean;
}) {
  if (!item.description) return null;
  let parts = parse(item.descriptionMarkup ?? "");
  // The plain text wins if the two were edited apart.
  if (parts.map((p) => p.text).join("") !== item.description) {
    parts = [{ mark: undefined, text: item.description }];
  }
  const used = Object.keys(marks).filter((id) => parts.some((p) => p.mark === id));
  return (
    <>
      <p className={`whitespace-pre-line ${className ?? ""}`}>
        {parts.map(({ mark, text }, i) =>
          mark && marks[mark] ? (
            <span key={i} className={`${marks[mark].className} ${mark === "stack" ? "" : "font-semibold"}`}>
              {text}
            </span>
          ) : (
            text
          ),
        )}
      </p>
      {legend && used.length > 0 && (
        <ul aria-label="What the colors mean" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-label text-base">
          {used.map((id) => (
            <li key={id} className={`flex items-center gap-2 ${marks[id].className}`}>
              <span aria-hidden className="size-2.5 bg-current" />
              {marks[id].label}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
