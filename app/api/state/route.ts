import { getStore } from "@/lib/store";

export async function GET() {
  const state = await getStore().getAll();
  return Response.json(state);
}
