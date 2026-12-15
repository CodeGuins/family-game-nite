import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { RewardRedeemHistoryEntry } from "@/lib/types";
import { BadRequestError, errorResponse } from "@/lib/api/errors";

interface RedeemBody {
  rewardName: string;
  totalCost: number;
  contributions: { player: string; amount: number }[];
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as RedeemBody;

  if (
    !body.rewardName ||
    typeof body.totalCost !== "number" ||
    !Array.isArray(body.contributions) ||
    body.contributions.length === 0
  ) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const sum = body.contributions.reduce((acc, c) => acc + c.amount, 0);
  if (sum !== body.totalCost) {
    return Response.json(
      { error: `Contributions (${sum}) must add up to the reward cost (${body.totalCost})` },
      { status: 400 },
    );
  }
  if (body.contributions.some((c) => c.amount <= 0)) {
    return Response.json({ error: "Each contribution must be a positive amount" }, { status: 400 });
  }

  try {
    const state = await getStore().mutate((s) => {
      // Check each player's combined share, so listing someone twice can't
      // overdraw them.
      const owed = new Map<string, number>();
      for (const c of body.contributions) owed.set(c.player, (owed.get(c.player) ?? 0) + c.amount);
      for (const [name, amount] of owed) {
        const player = s.players.find((p) => p.name === name);
        if (!player) throw new BadRequestError(`Unknown player: ${name}`);
        if (player.pointTotal < amount) {
          throw new BadRequestError(`${name} only has ${player.pointTotal} points, needs ${amount}`);
        }
      }

      for (const c of body.contributions) {
        const player = s.players.find((p) => p.name === c.player)!;
        player.pointTotal -= c.amount;
      }

      const entry: RewardRedeemHistoryEntry = {
        type: "reward-redeem",
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        rewardName: body.rewardName,
        totalCost: body.totalCost,
        contributions: body.contributions,
      };
      s.history = [entry, ...s.history];
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
