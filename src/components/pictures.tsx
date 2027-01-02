"use client";

import { X } from "lucide-react";
import { useRef, useState } from "react";
import type { Picture } from "@/lib/types";

/**
 * Small pictures with captions. Pressing one shows it large. `about` is what they show and
 * where, which search engines and screen readers get along with the caption.
 */
export function Pictures({ pictures, about, tall }: { pictures: Picture[]; about: string; tall?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Picture | null>(null);
  if (!pictures.length) return null;
  return (
    <>
      <ul
        className={`mt-3 grid gap-x-3 gap-y-4 ${tall ? "grid-cols-2 md:grid-cols-3" : "grid-cols-[repeat(auto-fill,minmax(150px,1fr))]"}`}
      >
        {pictures.map((picture) => (
          <li key={picture.src} className={tall ? "" : "max-w-64"}>
            <button
              type="button"
              onClick={() => {
                setOpen(picture);
                dialog.current?.showModal();
              }}
              className="group block w-full text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={picture.src}
                alt={`${picture.caption} (${about})`}
                loading="lazy"
                className={`w-full border border-line bg-coal object-contain group-hover:border-(--tier) ${tall ? "aspect-8/9" : "aspect-video"}`}
              />
              {/* Already read out as part of the picture. */}
              <span aria-hidden className="mt-1.5 block font-label text-base leading-tight">{picture.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={open?.caption}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 text-ink backdrop:bg-black/85"
      >
        {open && (
          <figure className="border border-line bg-panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.src} alt={`${open.caption} (${about})`} className="max-h-[calc(100dvh-7rem)] max-w-[calc(100vw-2rem)] object-contain" />
            <figcaption className="flex items-center justify-between gap-4 pl-4 font-label text-lg leading-tight">
              {/* Keeps a long caption from making the box wider than the picture. */}
              <span className="w-0 grow py-2">{open.caption}</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => dialog.current?.close()}
                className="grid size-12 shrink-0 place-items-center text-mute hover:text-ink"
              >
                <X className="size-6" />
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
