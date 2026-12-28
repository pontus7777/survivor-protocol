"use client";

import { Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { parseReport, ReportError, type ParsedReport } from "@/lib/run-report";
import { rememberRuns } from "@/lib/saved-runs";
import { submitRun, type SubmitResult } from "@/lib/submit-run";
import type { ExpansionId, MonsterLinks } from "@/lib/types";
import { RunDetails, type RunItemInfo, type RunSurvivorInfo } from "./run-details";
import { RunRow } from "./run-row";

interface Entry extends ParsedReport {
  result?: SubmitResult;
}

const problems = {
  closed: "Uploads aren't open yet. This run was not sent.",
  busy: "Too many uploads from your network. Try again in an hour.",
  failed: "This run couldn't be sent. Try again.",
};

/** A report is well under this. Anything larger is some other file. */
const maxBytes = 2_000_000;

export function RunUploader({
  items,
  survivors,
  monsters,
  compact,
}: {
  items: (RunItemInfo & { expansion: ExpansionId })[];
  survivors: RunSurvivorInfo[];
  monsters: MonsterLinks;
  /** Leaves out the list of runs, for the stats page. */
  compact?: boolean;
}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [errors, setErrors] = useState<{ file: string; message: string }[]>([]);
  const [showName, setShowName] = useState(false);
  const [forgetful, setForgetful] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const waiting = entries.filter((e) => !e.result || !("id" in e.result));
  const saved = entries.length - waiting.length;
  const problem = waiting.map((e) => e.result?.status).find((s) => s === "closed" || s === "busy" || s === "failed");
  const names = [...new Set(entries.map((e) => e.ownName).filter(Boolean))];

  async function read(files: File[]) {
    const expansions = new Map(items.map((i) => [i.slug, i.expansion]));
    const failed: typeof errors = [];
    const read: Entry[] = [];
    for (const file of files) {
      try {
        if (file.size > maxBytes) throw new ReportError("This isn't a Risk of Rain 2 run report.");
        read.push(await parseReport(await file.text(), expansions));
      } catch (error) {
        if (!(error instanceof ReportError)) console.error(error);
        failed.push({
          file: file.name,
          message: error instanceof ReportError ? error.message : "This file couldn't be read.",
        });
      }
    }
    setErrors(failed);
    if (read.length) setForgetful(!rememberRuns(read.map((e) => e.run)));
    setEntries((old) => {
      const all = new Map([...old, ...read].map((e) => [e.run.report_id, e]));
      // Picking a file again keeps what already happened to it.
      for (const e of old) all.set(e.run.report_id, e);
      return [...all.values()].sort((a, b) => b.run.played_at.localeCompare(a.run.played_at));
    });
  }

  async function send() {
    setBusy(true);
    for (const { run, ownName } of waiting) {
      const players = run.players.map((p) =>
        showName && p.player_number === run.uploader_player ? { ...p, display_name: ownName } : p,
      );
      const result = await submitRun({ ...run, players });
      setEntries((all) => all.map((e) => (e.run.report_id === run.report_id ? { ...e, result } : e)));
      // The rest would get the same answer.
      if (result.status === "closed" || result.status === "busy") break;
    }
    setBusy(false);
  }

  return (
    <div>
      <label
        className={`frame flex cursor-pointer flex-col items-center gap-3 border-dashed px-6 py-10 text-center focus-within:border-ember hover:border-ember ${dragging ? "border-ember" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!busy) void read([...e.dataTransfer.files]);
        }}
      >
        <Upload aria-hidden className="size-10 text-ember" strokeWidth={1.5} />
        <span className="font-display text-3xl">Drop your run reports here</span>
        <span className="text-lg text-mute">or press to choose files. You can pick many at once.</span>
        <input
          type="file"
          multiple
          accept=".xml"
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            void read([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </label>

      {errors.length > 0 && (
        <div role="alert" className="mt-4 border border-blood bg-blood/15 px-4 py-3">
          <p className="font-medium">
            {errors.length === 1 ? "1 file was left out" : `${errors.length} files were left out`}
          </p>
          <ul className="mt-1 text-mute">
            {errors.map((e, n) => (
              <li key={n} className="break-words">
                {e.file}: {e.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {entries.length > 0 && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl" role="status">
              {saved
                ? `${saved} of ${entries.length} on the site`
                : `${entries.length} ${entries.length === 1 ? "run" : "runs"} ready to upload`}
            </h2>
            {waiting.length > 0 && (
              <button className="btn disabled:opacity-60" disabled={busy} onClick={send}>
                {busy ? "Uploading…" : `Upload ${waiting.length} ${waiting.length === 1 ? "run" : "runs"}`}
              </button>
            )}
          </div>
          {waiting.length > 0 && names.length > 0 && (
            <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-lg">
              <input
                type="checkbox"
                className="size-5 accent-ember"
                checked={showName}
                disabled={busy}
                onChange={(e) => setShowName(e.target.checked)}
              />
              Show my name ({names.join(", ")}) on these runs
            </label>
          )}
          {forgetful && (
            <p role="alert" className="mt-3 text-[#ff8f80]">
              This browser couldn&apos;t save your stats. Private windows and full storage can cause that.
            </p>
          )}
          {compact ? (
            <p className="mt-3 text-mute">
              {problem
                ? problems[problem]
                : waiting.length
                  ? "Uploading is optional. It gives each run a page to share and adds it to the community stats."
                  : "Thanks! They show up in the community stats within about an hour."}
            </p>
          ) : (
            !forgetful && (
              <p className="mt-3 text-mute">
                These runs are also in{" "}
                <Link href="/runs/stats" className="text-ink underline underline-offset-4">
                  your stats
                </Link>
                , which stay in this browser.
              </p>
            )
          )}
          {!compact && (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {entries.map(({ run, result }) => (
                <li key={run.report_id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                    <RunRow run={run} survivors={survivors} />
                    {result && "id" in result && (
                      <Link
                        href={`/runs/${result.id}`}
                        className="inline-flex min-h-11 items-center text-lg text-ember underline underline-offset-4"
                      >
                        {result.status === "stored" ? "Open run page" : "Already uploaded, open its page"}
                      </Link>
                    )}
                    {result && !("id" in result) && <p className="text-[#ff8f80]">{problems[result.status]}</p>}
                  </div>
                  <details className="group">
                    <summary className="flex min-h-11 w-fit cursor-pointer items-center text-mute hover:text-ink">
                      <span className="group-open:hidden">Show details</span>
                      <span className="hidden group-open:inline">Hide details</span>
                    </summary>
                    <div className="py-4">
                      <RunDetails run={run} items={items} survivors={survivors} monsters={monsters} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
