import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { resolveKvConfig } from "@/lib/store/kvConfig";

const PREFIXED = {
  FAM_GAME_TWO_KV_REST_API_URL: "https://new-db.upstash.io",
  FAM_GAME_TWO_KV_REST_API_TOKEN: "new-token",
};
const UNPREFIXED = { KV_REST_API_URL: "https://old-db.upstash.io", KV_REST_API_TOKEN: "old-token" };

describe("resolveKvConfig", () => {
  test("uses the FAM_GAME_TWO_ variables production now has", () => {
    assert.deepEqual(resolveKvConfig(PREFIXED), {
      url: "https://new-db.upstash.io",
      token: "new-token",
      source: "FAM_GAME_TWO_KV_REST_API_URL / FAM_GAME_TWO_KV_REST_API_TOKEN",
    });
  });

  test("prefers FAM_GAME_TWO_ over the unprefixed names when both are set", () => {
    assert.equal(resolveKvConfig({ ...UNPREFIXED, ...PREFIXED })?.url, "https://new-db.upstash.io");
  });

  test("falls back to KV_REST_API_URL / KV_REST_API_TOKEN", () => {
    assert.deepEqual(resolveKvConfig(UNPREFIXED), {
      url: "https://old-db.upstash.io",
      token: "old-token",
      source: "KV_REST_API_URL / KV_REST_API_TOKEN",
    });
  });

  test("still accepts the plain Upstash names last", () => {
    const config = resolveKvConfig({ UPSTASH_REDIS_REST_URL: "https://u.upstash.io", UPSTASH_REDIS_REST_TOKEN: "t" });
    assert.equal(config?.source, "UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN");
  });

  test("never mixes a URL from one pair with a token from another", () => {
    const config = resolveKvConfig({
      FAM_GAME_TWO_KV_REST_API_URL: "https://new-db.upstash.io", // token missing
      ...UNPREFIXED,
    });
    assert.deepEqual(config, {
      url: "https://old-db.upstash.io",
      token: "old-token",
      source: "KV_REST_API_URL / KV_REST_API_TOKEN",
    });
  });

  test("ignores the other variables the integration adds (read-only token, redis:// URLs)", () => {
    assert.equal(
      resolveKvConfig({
        FAM_GAME_TWO_KV_REST_API_URL: "https://new-db.upstash.io",
        FAM_GAME_TWO_KV_REST_API_READ_ONLY_TOKEN: "read-only",
        FAM_GAME_TWO_KV_URL: "rediss://x",
        FAM_GAME_TWO_REDIS_URL: "rediss://x",
      }),
      null,
    );
  });

  test("treats blank values as unset", () => {
    assert.equal(resolveKvConfig({ KV_REST_API_URL: " ", KV_REST_API_TOKEN: "" }), null);
  });

  test("returns null when nothing is configured (local dev uses the file store)", () => {
    assert.equal(resolveKvConfig({}), null);
  });
});
