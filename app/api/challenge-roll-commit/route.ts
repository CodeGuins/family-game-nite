import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { errorResponse } from "@/lib/api/errors";
import { ActiveChallenge } from "@/lib/types";

interface RollCommitBody {
  player: string;
  challengeType: string;
  payload: Record<string, unknown>;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as RollCommitBody;
  if (!body.player || !body.challengeType || !body.payload) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const challenge: ActiveChallenge = {
    challengeType: body.challengeType,
    payload: body.payload,
    startedAt: new Date().toISOString(),
  };

  try {
    const state = await getStore().mutate((s) => {
      s.activeChallenges = { ...s.activeChallenges, [body.player]: challenge };
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
