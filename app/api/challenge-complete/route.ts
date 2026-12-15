import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin/adminAuth";
import { POINTS } from "@/lib/constants";
import { AvgnCompleteHistoryEntry } from "@/lib/types";
import { BadRequestError, errorResponse } from "@/lib/api/errors";

interface CompleteBody {
  player: string;
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();

  const body = (await req.json()) as CompleteBody;
  if (!body.player) return Response.json({ error: "Invalid request" }, { status: 400 });

  try {
    const state = await getStore().mutate((s) => {
      const active = s.activeChallenges[body.player];
      if (!active) throw new BadRequestError("No active challenge for this player");

      const gameTitle =
        typeof active.payload.gameTitle === "string" ? active.payload.gameTitle : active.challengeType;

      const entry: AvgnCompleteHistoryEntry = {
        type: "avgn-complete",
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        player: body.player,
        gameTitle,
        points: POINTS.legendary,
      };

      const player = s.players.find((p) => p.name === body.player);
      if (player) player.pointTotal += POINTS.legendary;

      s.history = [entry, ...s.history];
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
