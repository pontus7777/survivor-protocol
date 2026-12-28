"use client";

import { useState } from "react";

/** Copies this page's address, without anything after a ? or #. */
export function CopyLink() {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  return (
    <button
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.origin + location.pathname);
          setStatus("copied");
        } catch {
          setStatus("failed");
        }
      }}
    >
      <span aria-live="polite">
        {status === "copied" ? "Link copied" : status === "failed" ? "Copy it from the address bar" : "Copy link to share"}
      </span>
    </button>
  );
}
