import { NextRequest } from "next/server";
import { getStore } from "@/lib/store";
import { BadRequestError, errorResponse } from "@/lib/api/errors";
import { isAdminRequest, unauthorizedResponse } from "@/lib/admin/adminAuth";
import { POINTS } from "@/lib/constants";
import { GameOutcome, GameResultHistoryEntry } from "@/lib/types";

const OUTCOMES: readonly GameOutcome[] = ["win", "participate", "none"];

interface LogResultBody {
  categoryName: string;
  gameName: string;
  tournament: boolean;
  results: { player: string; outcome: GameOutcome }[];
  winPointType: "category" | "versus";
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return unauthorizedResponse();

  const body = (await req.json()) as LogResultBody;

  if (!body.categoryName || !body.gameName || !Array.isArray(body.results)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  // pointsFor() treats anything but "participate" as a win, so an unknown
  // outcome must never get that far.
  if (body.results.some((r) => !OUTCOMES.includes(r.outcome))) {
    return Response.json({ error: "Each outcome must be win, participate or none" }, { status: 400 });
  }
  const names = body.results.map((r) => r.player);
  if (new Set(names).size !== names.length) {
    return Response.json({ error: "Each player can only appear once" }, { status: 400 });
  }

  const relevantResults = body.results.filter((r) => r.outcome !== "none");
  if (relevantResults.length === 0) {
    return Response.json({ error: "At least one player must have a result" }, { status: 400 });
  }

  const pointsFor = (outcome: GameOutcome): number => {
    if (outcome === "participate") return POINTS.participation;
    if (body.tournament) return POINTS.tournamentWin;
    return body.winPointType === "versus" ? POINTS.versusWin : POINTS.categoryWin;
  };

  const entry: GameResultHistoryEntry = {
    type: "game-result",
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    categoryName: body.categoryName,
    gameName: body.gameName,
    tournament: body.tournament,
    results: relevantResults.map((r) => ({ player: r.player, outcome: r.outcome, points: pointsFor(r.outcome) })),
  };

  try {
    const state = await getStore().mutate((s) => {
      const players = entry.results.map((r) => {
        const player = s.players.find((p) => p.name === r.player);
        if (!player) throw new BadRequestError(`Unknown player: ${r.player}`);
        return player;
      });
      entry.results.forEach((r, i) => {
        players[i].pointTotal += r.points;
      });
      s.history = [entry, ...s.history];
      return s;
    });

    return Response.json(state);
  } catch (err) {
    return errorResponse(err);
  }
}
