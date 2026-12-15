"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { useAdmin } from "@/lib/admin/AdminContext";
import { CHALLENGE_REGISTRY } from "@/lib/challenges/registry";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { GameArt } from "@/components/ui/GameArt";
import { PANEL_REVEAL, TEXT_ERROR, TEXT_MUTED } from "@/lib/theme";
import { NETWORK_ERROR, responseError } from "@/lib/api/responseError";

export function ChallengeSpinner({ player, challengeTypeId }: { player: string; challengeTypeId: string }) {
  const { state, refetch } = useAppState();
  const { isAdmin, authHeaders } = useAdmin();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const challengeType = CHALLENGE_REGISTRY[challengeTypeId];

  if (!state || !challengeType) return null;

  const active = state.activeChallenges[player];
  const isThisType = active?.challengeType === challengeTypeId;

  // POST to an API route and refetch on success; on failure, show why.
  const run = async (url: string, body: unknown, failureLabel: string, headers: Record<string, string> = {}) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setError(await responseError(res, failureLabel));
        return;
      }
      await refetch();
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  // Swaps are free (no reroll cap) per the spec. When swapping, leave the
  // current challenge out of the draw so "something new" is actually new.
  const spin = async () => {
    const currentPayload = active && isThisType ? JSON.stringify(active.payload) : null;
    const fullPool = challengeType.getPool(state);
    const freshPool = fullPool.filter((item) => JSON.stringify(challengeType.toPayload(item)) !== currentPayload);
    const pool = freshPool.length > 0 ? freshPool : fullPool;
    if (pool.length === 0) {
      setError(`There are no ${challengeType.label}s to pick from.`);
      return;
    }
    const item = pool[Math.floor(Math.random() * pool.length)];
    const payload = challengeType.toPayload(item);
    await run("/api/challenge-roll-commit", { player, challengeType: challengeTypeId, payload }, "Spin failed");
  };

  const complete = () =>
    run("/api/challenge-complete", { player }, "Couldn't mark the challenge complete", authHeaders());

  const removeQuest = () => run("/api/challenge-remove", { player }, "Couldn't remove the quest");

  const errorMessage = error && (
    <p role="alert" className={`text-sm ${TEXT_ERROR}`}>
      {error}
    </p>
  );

  if (!active || !isThisType) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/15 p-8 text-center">
        <p className={TEXT_MUTED}>
          No active {challengeType.label} for {player} yet.
        </p>
        <Button onClick={spin} disabled={submitting}>
          {submitting ? "Spinning…" : `Spin for a ${challengeType.label}`}
        </Button>
        {errorMessage}
      </div>
    );
  }

  const display = challengeType.renderActive(active.payload);

  return (
    <div className={`flex flex-col gap-4 p-6 ${PANEL_REVEAL}`}>
      <div className="flex items-center justify-between">
        <Badge tone="gold">Active Challenge</Badge>
        <span className={`text-xs ${TEXT_MUTED}`}>Started {new Date(active.startedAt).toLocaleDateString()}</span>
      </div>
      <GameArt gameName={display.title} />
      <div>
        <h3 className="text-2xl font-bold text-slate-100">{display.title}</h3>
        {display.subtitle && <p className={`text-sm ${TEXT_MUTED}`}>{display.subtitle}</p>}
        {display.link && (
          <a
            href={display.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-sm font-medium text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200"
          >
            {display.link.label} →
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={spin} disabled={submitting}>
          Swap for something new
        </Button>
        <Button variant="danger" onClick={removeQuest} disabled={submitting}>
          Remove quest
        </Button>
        {isAdmin && (
          <Button onClick={complete} disabled={submitting}>
            Mark complete (+60 pts)
          </Button>
        )}
      </div>
      {errorMessage}
    </div>
  );
}
