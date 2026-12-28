import { BookOpen } from "lucide-react";
import { wikiUrl } from "@/lib/game";

/** Small corner link from a card to its page on the wiki. */
export function WikiLink({ name, page = name }: { name: string; page?: string }) {
  return (
    <a
      href={wikiUrl(page)}
      aria-label={`${name} on the wiki`}
      className="-mt-2 -mr-2 ml-auto flex h-11 shrink-0 items-center gap-1.5 self-start px-2 font-label text-base text-mute hover:text-ember"
    >
      <BookOpen aria-hidden className="size-4" strokeWidth={1.75} />
      Wiki
    </a>
  );
}
