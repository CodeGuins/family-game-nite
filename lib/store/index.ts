import { AppState } from "../types";
import { SEED_AVGN_LIST, SEED_GAME_LIST } from "../seed";
import { Store } from "./types";
import { hasKvCredentials, kvStore } from "./kv";
import { fileStore } from "./file";

let store: Store | null = null;

function selectBackend(): Store {
  if (hasKvCredentials()) return kvStore;

  // The file store is for local dev only. On Vercel the filesystem is
  // ephemeral, so falling back to it would "work" until the next cold start
  // and then silently lose every point total. Fail loudly instead.
  if (process.env.VERCEL) {
    throw new Error(
      "Storage misconfigured: running on Vercel without Upstash Redis credentials. " +
        "Set KV_REST_API_URL / KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN), " +
        "e.g. via the Vercel Marketplace → Upstash integration.",
    );
  }

  return fileStore;
}

// The game picker list and AVGN pool are code, not data: nothing in the app
// edits them, and edits to lib/seed.ts must reach production without a DB
// migration. Whatever a backend has persisted for them is ignored.
function withListsFromCode(state: AppState): AppState {
  return { ...state, gameList: SEED_GAME_LIST, avgnList: SEED_AVGN_LIST };
}

function wrap(backend: Store): Store {
  return {
    async getAll() {
      return withListsFromCode(await backend.getAll());
    },
    async mutate(updater) {
      const next = await backend.mutate((s) => updater(withListsFromCode(s)));
      return withListsFromCode(next);
    },
    ping: () => backend.ping(),
  };
}

export function getStore(): Store {
  if (!store) {
    store = wrap(selectBackend());
  }
  return store;
}

// Test seam: lets route-handler tests (tests/) run against an in-memory
// backend. Pass null to go back to normal backend selection.
export function setStoreBackendForTests(backend: Store | null): void {
  store = backend ? wrap(backend) : null;
}
