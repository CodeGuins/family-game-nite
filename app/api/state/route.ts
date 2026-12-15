import { getStore } from "@/lib/store";

export async function GET() {
  try {
    const state = await getStore().getAll();
    return Response.json(state);
  } catch (err) {
    // Surface storage misconfiguration (e.g. missing Upstash env vars on
    // Vercel) to the UI instead of a blank page.
    console.error(err);
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}
