import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { errorResponse } from "@/lib/api/errors";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin/adminAuth";
import { POINTS } from "@/lib/constants";
import { LegendaryAchievement, LegendaryCategory } from "@/lib/types";

interface AddBody {
  title: string;
  category: LegendaryCategory;
  points?: number;
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();

  const body = (await req.json()) as AddBody;
  if (!body.title?.trim() || !body.category) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const achievement: LegendaryAchievement = {
    id: crypto.randomUUID(),
    title: body.title.trim(),
    category: body.category,
    points: typeof body.points === "number" && body.points > 0 ? body.points : POINTS.legendary,
  };

  try {
    const state = await getStore().mutate((s) => {
      s.legendaryProgress.achievements = [...s.legendaryProgress.achievements, achievement];
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
