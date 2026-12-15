import { NextRequest } from "next/server";
import { setStoreBackendForTests } from "@/lib/store";
import type { Store } from "@/lib/store/types";
import { buildSeedState } from "@/lib/seed";
import type { AppState } from "@/lib/types";

export const ADMIN_PASSWORD = "test-admin-password";

// In-memory backend that behaves like the real ones: every read hands out a
// fresh copy, and only what mutate() returns is persisted.
export function installMemoryStore(initial: AppState = buildSeedState()) {
  let saved = structuredClone(initial);
  let pings = 0;
  const backend: Store = {
    async getAll() {
      return structuredClone(saved);
    },
    async mutate(updater) {
      const next = updater(structuredClone(saved));
      saved = structuredClone(next);
      return next;
    },
    async ping() {
      pings++;
      return { backend: "memory" };
    },
  };
  setStoreBackendForTests(backend);
  return {
    get state(): AppState {
      return structuredClone(saved);
    },
    get pings(): number {
      return pings;
    },
  };
}

export function seedWithPoints(points: Record<string, number>): AppState {
  const state = buildSeedState();
  for (const p of state.players) {
    p.pointTotal = points[p.name] ?? 0;
  }
  return state;
}

export function pointsOf(state: AppState): Record<string, number> {
  return Object.fromEntries(state.players.map((p) => [p.name, p.pointTotal]));
}

export function post(body: unknown, { admin = false }: { admin?: boolean } = {}): NextRequest {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (admin) {
    headers["x-admin-password"] = ADMIN_PASSWORD;
  }
  return new NextRequest("http://localhost/api/test", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

export async function json(res: Response): Promise<{ status: number; body: Record<string, unknown> }> {
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}
