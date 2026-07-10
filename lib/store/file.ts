import { promises as fs } from "fs";
import path from "path";
import { AppState } from "../types";
import { buildSeedState } from "../seed";
import { Store } from "./types";

function resolveDbPath(): string {
  // Vercel lambdas have a read-only working directory; /tmp is writable.
  if (process.env.VERCEL === "1") {
    return path.join("/tmp", "family-game-nite-db.json");
  }
  return path.join(process.cwd(), ".data", "db.json");
}

const DB_PATH = resolveDbPath();

async function readState(): Promise<AppState> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as AppState;
  } catch {
    const seeded = buildSeedState();
    // Best effort: boot from seed even if persistence is unavailable.
    await writeState(seeded);
    return seeded;
  }
}

async function writeState(state: AppState): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Keep the app usable if local-file persistence is not writable.
  }
}

// Dev-only fallback store: single JSON file, no locking. Two concurrent
// mutations could race and lose an update — acceptable at family-app scale
// and not worth solving here (same tradeoff accepted in the KV backend).
export const fileStore: Store = {
  getAll: readState,
  async mutate(updater) {
    const current = await readState();
    const next = updater(current);
    await writeState(next);
    return next;
  },
};
