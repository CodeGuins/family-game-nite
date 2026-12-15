import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { errorResponse } from "@/lib/api/errors";

interface RemoveChallengeBody {
  player: string;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as RemoveChallengeBody;
  if (!body.player) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const state = await getStore().mutate((s) => {
      const remainingChallenges = { ...s.activeChallenges };
      delete remainingChallenges[body.player];
      s.activeChallenges = remainingChallenges;
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
