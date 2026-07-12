"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { useAdmin } from "@/lib/admin/AdminContext";
import { CHALLENGE_REGISTRY } from "@/lib/challenges/registry";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { GameArt } from "@/components/ui/GameArt";
import { PANEL_REVEAL, TEXT_MUTED } from "@/lib/theme";

function rerollStorageKey(challengeTypeId: string, player: string) {
  return `fgn-reroll-${challengeTypeId}-${player}`;
}

function readRerollCount(challengeTypeId: string, player: string): number {
  if (typeof window === "undefined") return 0;
  const stored = sessionStorage.getItem(rerollStorageKey(challengeTypeId, player));
  return stored ? parseInt(stored, 10) : 0;
}

export function ChallengeSpinner({ player, challengeTypeId }: { player: string; challengeTypeId: string }) {
  const { state, refetch } = useAppState();
  const { isAdmin, authHeaders } = useAdmin();
  // Re-read directly during render (rather than effect+state): sessionStorage
  // is synchronous, this component only renders client-side once app state
  // has loaded, and every mutation already forces a re-render via refetch().
  const [rerollCount, setRerollCount] = useState(() => readRerollCount(challengeTypeId, player));
  const [submitting, setSubmitting] = useState(false);

  const challengeType = CHALLENGE_REGISTRY[challengeTypeId];

  if (!state || !challengeType) return null;

  const active = state.activeChallenges[player];
  const isThisType = active?.challengeType === challengeTypeId;

  const spin = async (isReroll: boolean) => {
    const pool = challengeType.getPool(state);
    if (pool.length === 0) return;
    const item = pool[Math.floor(Math.random() * pool.length)];
    const payload = challengeType.toPayload(item);

    setSubmitting(true);
    try {
      const res = await fetch("/api/challenge-roll-commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player, challengeType: challengeTypeId, payload }),
      });
      if (!res.ok) return;
      await refetch();
      if (isReroll) {
        const next = rerollCount + 1;
        sessionStorage.setItem(rerollStorageKey(challengeTypeId, player), String(next));
        setRerollCount(next);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const complete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenge-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ player }),
      });
      if (res.ok) await refetch();
    } finally {
      setSubmitting(false);
    }
  };

  const removeQuest = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/challenge-remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player }),
      });
      if (res.ok) {
        await refetch();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const rerollsLeft = challengeType.rerollCap - rerollCount;

  if (!active || !isThisType) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-white/15 p-8 text-center">
        <p className={TEXT_MUTED}>
          No active {challengeType.label} for {player} yet.
        </p>
        <Button onClick={() => spin(false)} disabled={submitting}>
          {submitting ? "Spinning…" : `Spin for a ${challengeType.label}`}
        </Button>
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
        <Button variant="secondary" onClick={() => spin(true)} disabled={submitting || rerollsLeft <= 0}>
          {rerollsLeft > 0 ? `Reroll (${rerollsLeft} left)` : "No rerolls left"}
        </Button>
        <Button variant="secondary" onClick={() => spin(false)} disabled={submitting}>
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
    </div>
  );
}
