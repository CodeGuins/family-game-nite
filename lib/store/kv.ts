import { Redis } from "@upstash/redis";
import { AppState } from "../types";
import { buildSeedState } from "../seed";
import { Store } from "./types";
import { resolveKvConfig } from "./kvConfig";

// FAM_GAME_TWO_KV_REST_API_* first, then KV_REST_API_*, then
// UPSTASH_REDIS_REST_* — see kvConfig.ts.
const config = resolveKvConfig();

export function hasKvCredentials(): boolean {
  return config !== null;
}

const redis = config ? new Redis({ url: config.url, token: config.token }) : null;

// gameList / avgnList are deliberately not persisted: they're read from
// lib/seed.ts on every request (see lib/store/index.ts). Older deployments
// may still have "gameList" / "avgnList" keys in Redis; they're now unused.
const KEYS = ["players", "history", "activeChallenges", "legendaryProgress"] as const;

async function readState(): Promise<AppState> {
  if (!redis) throw new Error("Upstash Redis is not configured");

  const values = await redis.mget<
    [
      AppState["players"] | null,
      AppState["history"] | null,
      AppState["activeChallenges"] | null,
      AppState["legendaryProgress"] | null,
    ]
  >(...KEYS);

  const seeded = buildSeedState();

  if (values.every((v) => v === null || v === undefined)) {
    await writeState(seeded);
    return seeded;
  }

  const [players, history, activeChallenges, legendaryProgress] = values;
  return {
    ...seeded,
    players: players ?? seeded.players,
    history: history ?? seeded.history,
    activeChallenges: activeChallenges ?? seeded.activeChallenges,
    legendaryProgress: legendaryProgress ?? seeded.legendaryProgress,
  };
}

async function writeState(state: AppState): Promise<void> {
  if (!redis) throw new Error("Upstash Redis is not configured");

  const pipeline = redis.pipeline();
  pipeline.set(KEYS[0], state.players);
  pipeline.set(KEYS[1], state.history);
  pipeline.set(KEYS[2], state.activeChallenges);
  pipeline.set(KEYS[3], state.legendaryProgress);
  await pipeline.exec();
}

// Same accepted tradeoff as the file store: no locking around
// read-modify-write. Fine at family-app scale, not worth solving here.
export const kvStore: Store = {
  getAll: readState,
  async mutate(updater) {
    const current = await readState();
    const next = updater(current);
    await writeState(next);
    return next;
  },
  async ping() {
    if (!redis || !config) throw new Error("Upstash Redis is not configured");
    // One tiny read command: enough for Upstash to count the database as
    // active, without transferring any app data.
    await redis.exists(KEYS[0]);
    // Variable names only (never values), so a manual run of the cron route
    // shows which database credentials production is using.
    return { backend: `upstash (${config.source})` };
  },
};
