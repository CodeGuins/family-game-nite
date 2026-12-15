import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin/adminAuth";
import { LegendaryCompleteHistoryEntry } from "@/lib/types";
import { BadRequestError, errorResponse } from "@/lib/api/errors";

interface ToggleBody {
  achievementId: string;
  player: string;
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();

  const body = (await req.json()) as ToggleBody;
  if (!body.achievementId || !body.player) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const state = await getStore().mutate((s) => {
      const achievement = s.legendaryProgress.achievements.find((a) => a.id === body.achievementId);
      if (!achievement) throw new BadRequestError("Unknown achievement");

      const player = s.players.find((p) => p.name === body.player);
      if (!player) throw new BadRequestError("Unknown player");

      const existingCompletions = s.legendaryProgress.completions[body.achievementId] ?? {};
      const alreadyComplete = Boolean(existingCompletions[body.player]);

      const entry: LegendaryCompleteHistoryEntry = {
        type: "legendary-complete",
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        player: body.player,
        achievementTitle: achievement.title,
        points: achievement.points,
        reversed: alreadyComplete,
      };

      if (alreadyComplete) {
        const remaining = { ...existingCompletions };
        delete remaining[body.player];
        s.legendaryProgress.completions[body.achievementId] = remaining;
        player.pointTotal -= achievement.points;
      } else {
        s.legendaryProgress.completions[body.achievementId] = {
          ...existingCompletions,
          [body.player]: { completedAt: entry.timestamp },
        };
        player.pointTotal += achievement.points;
      }

      s.history = [entry, ...s.history];
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
