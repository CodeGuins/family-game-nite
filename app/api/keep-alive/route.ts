import type { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { errorResponse } from "@/lib/api/errors";

// Daily keep-alive, invoked by the Vercel cron in vercel.json. Upstash deletes
// free databases after ~30 days without requests, so this makes one tiny read
// each day to keep production's database from ever going idle. It pings the
// same database the app uses (getStore()), so its credentials come from the
// one lookup in lib/store/kvConfig.ts: FAM_GAME_TWO_KV_REST_API_URL/_TOKEN,
// falling back to KV_REST_API_URL/_TOKEN. The response names which pair was
// used (names only, never values).
//
// Auth: Vercel sends `Authorization: Bearer <CRON_SECRET>` on cron requests
// when the project has a CRON_SECRET environment variable. Fails closed: with
// no CRON_SECRET configured, every request (including the cron's) gets 401.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { backend } = await getStore().ping();
    return Response.json(
      { ok: true, backend, at: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    // Logged by errorResponse, so a failed run shows up in Vercel's logs.
    return errorResponse(err);
  }
}
