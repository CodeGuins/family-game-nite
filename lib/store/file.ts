import { promises as fs } from "fs";
import path from "path";
import { AppState } from "../types";
import { buildSeedState } from "../seed";
import { Store } from "./types";

const DB_PATH = path.join(process.cwd(), ".data", "db.json");

async function readState(): Promise<AppState> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as AppState;
  } catch {
    const seeded = buildSeedState();
    await writeState(seeded);
    return seeded;
  }
}

async function writeState(state: AppState): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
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
