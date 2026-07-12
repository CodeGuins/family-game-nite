import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";

interface RemoveChallengeBody {
  player: string;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as RemoveChallengeBody;
  if (!body.player) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const state = await getStore().mutate((s) => {
    const remainingChallenges = { ...s.activeChallenges };
    delete remainingChallenges[body.player];
    s.activeChallenges = remainingChallenges;
    return s;
  });

  return Response.json(state);
}
