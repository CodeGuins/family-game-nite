import { afterEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { GET as keepAlive } from "@/app/api/keep-alive/route";
import { setStoreBackendForTests } from "@/lib/store";
import { installMemoryStore } from "./helpers";

const SECRET = "test-cron-secret-0123456789";

function get(authorization?: string): NextRequest {
  return new NextRequest("http://localhost/api/keep-alive", {
    headers: authorization ? { authorization } : {},
  });
}

afterEach(() => {
  delete process.env.CRON_SECRET;
  setStoreBackendForTests(null);
});

describe("keep-alive cron route", () => {
  test("pings the database when called with Vercel's cron auth header", async () => {
    process.env.CRON_SECRET = SECRET;
    const store = installMemoryStore();
    const res = await keepAlive(get(`Bearer ${SECRET}`));
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; backend: string };
    assert.equal(body.ok, true);
    assert.equal(body.backend, "memory");
    assert.equal(store.pings, 1);
  });

  test("rejects a missing or wrong secret without touching the database", async () => {
    process.env.CRON_SECRET = SECRET;
    const store = installMemoryStore();
    for (const header of [undefined, "Bearer wrong", SECRET]) {
      assert.equal((await keepAlive(get(header))).status, 401, String(header));
    }
    assert.equal(store.pings, 0);
  });

  test("fails closed when CRON_SECRET isn't configured", async () => {
    const store = installMemoryStore();
    for (const header of [undefined, "Bearer ", "Bearer undefined"]) {
      assert.equal((await keepAlive(get(header))).status, 401, String(header));
    }
    assert.equal(store.pings, 0);
  });

  test("reports a storage failure as a 500 with the reason", async () => {
    process.env.CRON_SECRET = SECRET;
    setStoreBackendForTests({
      getAll: () => Promise.reject(new Error("unused")),
      mutate: () => Promise.reject(new Error("unused")),
      ping: () => Promise.reject(new Error("Upstash unreachable")),
    });
    const original = console.error;
    console.error = () => {}; // errorResponse logs; keep test output clean
    try {
      const res = await keepAlive(get(`Bearer ${SECRET}`));
      assert.equal(res.status, 500);
      assert.equal(((await res.json()) as { error: string }).error, "Upstash unreachable");
    } finally {
      console.error = original;
    }
  });
});
