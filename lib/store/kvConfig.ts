// Where the Upstash Redis REST credentials come from, in priority order.
//
// Production's current database was connected through the Vercel Upstash
// integration with the prefix FAM_GAME_TWO_, so its variables are
// FAM_GAME_TWO_KV_REST_API_URL / FAM_GAME_TWO_KV_REST_API_TOKEN. The
// unprefixed names (what the integration injects with no prefix) and the
// plain Upstash names are fallbacks.
//
// URL and token are always taken from the same pair, so a URL from one
// database is never combined with a token from another.
export const KV_ENV_PAIRS = [
  { url: "FAM_GAME_TWO_KV_REST_API_URL", token: "FAM_GAME_TWO_KV_REST_API_TOKEN" },
  { url: "KV_REST_API_URL", token: "KV_REST_API_TOKEN" },
  { url: "UPSTASH_REDIS_REST_URL", token: "UPSTASH_REDIS_REST_TOKEN" },
] as const;

export interface KvConfig {
  url: string;
  token: string;
  // Which variables were used, e.g. "FAM_GAME_TWO_KV_REST_API_URL / _TOKEN".
  // Safe to log or return: names only, never values.
  source: string;
}

export function resolveKvConfig(env: Record<string, string | undefined> = process.env): KvConfig | null {
  for (const pair of KV_ENV_PAIRS) {
    const url = env[pair.url]?.trim();
    const token = env[pair.token]?.trim();
    if (url && token) {
      return { url, token, source: `${pair.url} / ${pair.token}` };
    }
  }
  return null;
}

// For error messages and docs.
export const KV_ENV_HELP = KV_ENV_PAIRS.map((p) => `${p.url} + ${p.token}`).join(", or ");
