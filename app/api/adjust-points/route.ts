import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin/adminAuth";
import { PointAdjustHistoryEntry } from "@/lib/types";
import { BadRequestError, errorResponse } from "@/lib/api/errors";

interface AdjustPointsBody {
  player: string;
  amount: number;
  reason: string;
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();

  const body = (await req.json()) as AdjustPointsBody;
  if (!body.player || typeof body.amount !== "number" || !Number.isFinite(body.amount) || body.amount === 0) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const entry: PointAdjustHistoryEntry = {
    type: "point-adjust",
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    player: body.player,
    amount: body.amount,
    reason: body.reason?.trim() || "Manual adjustment",
  };

  try {
    const state = await getStore().mutate((s) => {
      const player = s.players.find((p) => p.name === body.player);
      if (!player) throw new BadRequestError("Unknown player");
      player.pointTotal += body.amount;
      s.history = [entry, ...s.history];
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
