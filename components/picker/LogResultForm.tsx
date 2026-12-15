"use client";

import { useMemo, useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { useAdmin } from "@/lib/admin/AdminContext";
import { GameOutcome, PLAYER_NAMES } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { INPUT, PANEL } from "@/lib/theme";
import { NETWORK_ERROR, responseError } from "@/lib/api/responseError";

export function LogResultForm({
  defaultCategoryId,
  defaultGameName,
}: {
  defaultCategoryId?: string;
  defaultGameName?: string;
}) {
  const { state, refetch } = useAppState();
  const { isAdmin, authHeaders } = useAdmin();

  const categories = useMemo(() => state?.gameList ?? [], [state]);
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? categories[0]?.id ?? "");
  const [gameName, setGameName] = useState(defaultGameName ?? "");
  const [tournament, setTournament] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, GameOutcome>>(
    Object.fromEntries(PLAYER_NAMES.map((n) => [n, "none"])) as Record<string, GameOutcome>,
  );
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const category = useMemo(() => categories.find((c) => c.id === categoryId), [categories, categoryId]);
  const gamesForCategory = category?.games ?? [];
  const effectiveGameName = gameName || gamesForCategory[0]?.name || "";

  if (!isAdmin) {
    return (
      <p className="rounded-lg border border-dashed border-white/15 p-4 text-sm text-slate-400">
        Admin login required to log a game night result.
      </p>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/log-result", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          categoryName: category.name,
          gameName: effectiveGameName,
          tournament,
          winPointType: category.winPointType,
          results: PLAYER_NAMES.map((player) => ({ player, outcome: outcomes[player] })),
        }),
      });
      if (!res.ok) {
        setMessage(await responseError(res, "Failed to log result"));
      } else {
        setMessage("Result logged!");
        setOutcomes(Object.fromEntries(PLAYER_NAMES.map((n) => [n, "none"])) as Record<string, GameOutcome>);
        await refetch();
      }
    } catch {
      setMessage(NETWORK_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-4 p-5 ${PANEL}`}>
      <h3 className="font-bold text-slate-100">Log Result</h3>

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
        Category
        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setGameName("");
          }}
          className={INPUT}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
        Game
        <select value={effectiveGameName} onChange={(e) => setGameName(e.target.value)} className={INPUT}>
          {gamesForCategory.map((g) => (
            <option key={g.name} value={g.name}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
        <input type="checkbox" checked={tournament} onChange={(e) => setTournament(e.target.checked)} />
        Tournament / bracket-style night (12 pts for the win instead of the usual category rate)
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PLAYER_NAMES.map((player) => (
          <label key={player} className="flex items-center justify-between gap-2 text-sm font-medium text-slate-300">
            {player}
            <select
              value={outcomes[player]}
              onChange={(e) => setOutcomes((prev) => ({ ...prev, [player]: e.target.value as GameOutcome }))}
              className={`${INPUT} py-1.5`}
            >
              <option value="none">Didn&apos;t play</option>
              <option value="participate">Participated</option>
              <option value="win">Won</option>
            </select>
          </label>
        ))}
      </div>

      {message && <p className="text-sm text-cyan-300">{message}</p>}

      <Button type="submit" disabled={submitting || !category}>
        {submitting ? "Logging…" : "Log result"}
      </Button>
    </form>
  );
}
