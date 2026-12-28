import type { RunUpload } from "./runs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export type SubmitResult =
  | { status: "stored" | "duplicate"; id: string }
  /** closed: this database doesn't take uploads. busy: too many uploads from this address. */
  | { status: "closed" | "busy" | "failed" };

/** Sends one run to submit_run() in the database, which checks and stores it. */
export async function submitRun(run: RunUpload): Promise<SubmitResult> {
  if (!url || !key) return { status: "closed" };
  try {
    const response = await fetch(`${url}/rest/v1/rpc/submit_run`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_run: run }),
    });
    if (response.ok) return await response.json();
    if (response.status === 404) return { status: "closed" };
    return { status: response.status === 429 ? "busy" : "failed" };
  } catch {
    return { status: "failed" };
  }
}
