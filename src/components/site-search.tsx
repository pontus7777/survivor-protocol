"use client";

import { FileText, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { search, type SearchEntry } from "@/lib/search";

const dialogId = "site-search";

/** Opens the search from anywhere on the site. */
export function openSearch() {
  const dialog = document.getElementById(dialogId) as HTMLDialogElement | null;
  if (dialog && !dialog.open) dialog.showModal();
}

/** The one search box of the site, over the page. Also opens with / or Ctrl+K. */
export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]");
      const slash = e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey;
      const ctrlK = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey);
      if ((!slash && !ctrlK) || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      openSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  async function load() {
    if (entries) return;
    setFailed(false);
    try {
      const response = await fetch("/search.json");
      if (!response.ok) throw new Error(String(response.status));
      setEntries(await response.json());
    } catch {
      setFailed(true);
    }
  }

  const text = query.trim();
  const found = entries ? search(entries, text) : [];
  const options: SearchEntry[] = text
    ? [
        ...found,
        { name: `Items that mention “${text}”`, kind: "Item list", href: `/items?q=${encodeURIComponent(text)}` },
      ]
    : [];
  const close = () => dialog.current?.close();

  function select(index: number) {
    const next = (index + options.length) % options.length;
    setSelected(next);
    document.getElementById(`${dialogId}-${next}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }

  return (
    <dialog
      ref={dialog}
      id={dialogId}
      aria-label="Search the site"
      onClose={() => {
        setQuery("");
        setSelected(0);
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="mx-auto mt-0 max-h-none w-full max-w-2xl bg-transparent p-0 text-ink backdrop:bg-black/75 sm:mt-[10vh] sm:px-4"
    >
      <div className="border border-line bg-panel shadow-[0_24px_60px_#000c]">
        <div className="flex items-center border-b border-line focus-within:border-ember">
          <Search aria-hidden className="ml-4 size-5 shrink-0 text-mute" />
          <input
            // The dialog focuses this when it opens.
            onFocus={load}
            type="text"
            role="combobox"
            aria-label="Search the site"
            aria-expanded={options.length > 0}
            aria-controls={`${dialogId}-results`}
            aria-activedescendant={options.length ? `${dialogId}-${selected}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Search the site"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            onKeyDown={(e) => {
              if (!options.length || e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown") select(selected + 1);
              else if (e.key === "ArrowUp") select(selected - 1);
              // Until the list has loaded, the first option isn't the best match yet.
              else if (e.key === "Enter" && (entries || failed)) {
                router.push(options[selected].href);
                close();
              } else return;
              e.preventDefault();
            }}
            className="h-14 min-w-0 grow bg-transparent px-3 text-lg outline-none placeholder:text-mute"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={close}
            className="grid size-14 shrink-0 place-items-center text-mute hover:text-ink"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="max-h-[min(28rem,calc(100dvh-4rem))] overflow-y-auto overscroll-contain">
          <p role="status" className={`px-4 text-mute ${text && found.length ? "sr-only" : "py-4"}`}>
            {failed
              ? "The search list didn't load. Check your connection and open the search again."
              : !text
                ? "Find any item, survivor, monster, stage, chest, shrine or status effect."
                : !entries
                  ? "Loading…"
                  : found.length
                    ? `${found.length} ${found.length === 1 ? "result" : "results"}`
                    : `Nothing is called “${text}”.`}
          </p>
          <div role="listbox" id={`${dialogId}-results`} aria-label="Results">
            {options.map((o, i) => (
              <Link
                key={o.href}
                id={`${dialogId}-${i}`}
                role="option"
                aria-selected={i === selected}
                tabIndex={-1}
                href={o.href}
                prefetch={false}
                onClick={close}
                onMouseMove={() => i !== selected && setSelected(i)}
                className="flex min-h-14 items-center gap-3 px-4 py-1.5 aria-selected:bg-raised"
              >
                <span
                  className="grid size-11 shrink-0 place-items-center overflow-hidden border bg-coal"
                  style={{ borderColor: o.color ? `color-mix(in srgb, ${o.color} 55%, #15161a)` : "transparent" }}
                >
                  {o.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={o.image}
                      alt=""
                      className={o.href.startsWith("/environments/") ? "size-full object-cover" : "size-[88%] object-contain"}
                    />
                  ) : o.color ? null : (
                    <FileText aria-hidden className="size-5 text-mute" />
                  )}
                </span>
                <span className="min-w-0 grow text-lg leading-tight">{o.name}</span>
                <span className="shrink-0 text-right font-label text-base leading-tight text-mute">{o.kind}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
