import { Store } from "./types";
import { hasKvCredentials, kvStore } from "./kv";
import { fileStore } from "./file";

let store: Store | null = null;

function selectStore(): Store {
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

export function getStore(): Store {
  if (!store) {
    store = selectStore();
  }
  return store;
}
