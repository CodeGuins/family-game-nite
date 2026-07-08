"use client";

import { useMemo, useState } from "react";
import { RewardTier } from "@/lib/constants";
import { Player, PLAYER_NAMES } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { INPUT } from "@/lib/theme";

export function RedeemModal({
  reward,
  players,
  defaultPlayer,
  onClose,
  onRedeemed,
}: {
  reward: RewardTier;
  players: Player[];
  defaultPlayer?: string | null;
  onClose: () => void;
  onRedeemed: () => Promise<void>;
}) {
  const [mode, setMode] = useState<"solo" | "split">("solo");
  const [soloPlayer, setSoloPlayer] = useState(defaultPlayer ?? PLAYER_NAMES[0]);
  const [splitAmounts, setSplitAmounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const balanceOf = (name: string) => players.find((p) => p.name === name)?.pointTotal ?? 0;

  const splitContributors = Object.keys(splitAmounts).filter((p) => splitAmounts[p] > 0);
  const splitTotal = splitContributors.reduce((sum, p) => sum + splitAmounts[p], 0);

  const toggleContributor = (name: string, checked: boolean) => {
    setSplitAmounts((prev) => {
      const next = { ...prev };
      if (checked) next[name] = next[name] ?? 0;
      else delete next[name];
      return next;
    });
  };

  const distributeEvenly = () => {
    const names = Object.keys(splitAmounts);
    if (names.length === 0) return;
    const base = Math.floor(reward.cost / names.length);
    const remainder = reward.cost - base * names.length;
    const next: Record<string, number> = {};
    names.forEach((name, i) => {
      next[name] = base + (i < remainder ? 1 : 0);
    });
    setSplitAmounts(next);
  };

  const contributions = useMemo(() => {
    if (mode === "solo") return [{ player: soloPlayer, amount: reward.cost }];
    return splitContributors.map((player) => ({ player, amount: splitAmounts[player] }));
  }, [mode, soloPlayer, reward.cost, splitContributors, splitAmounts]);

  const canSubmit =
    mode === "solo"
      ? balanceOf(soloPlayer) >= reward.cost
      : splitTotal === reward.cost &&
        splitContributors.length > 0 &&
        splitContributors.every((player) => balanceOf(player) >= splitAmounts[player]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reward-redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardName: reward.name, totalCost: reward.cost, contributions }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Redemption failed");
      } else {
        await onRedeemed();
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Redeem: ${reward.name}`}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-400">Cost: {reward.cost} points</p>

        <div className="flex gap-2">
          <button
            onClick={() => setMode("solo")}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${mode === "solo" ? "bg-linear-to-r from-fuchsia-600 to-cyan-500 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
          >
            Just me
          </button>
          <button
            onClick={() => setMode("split")}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${mode === "split" ? "bg-linear-to-r from-fuchsia-600 to-cyan-500 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
          >
            Split with others
          </button>
        </div>

        {mode === "solo" ? (
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
            Who&apos;s redeeming?
            <select value={soloPlayer} onChange={(e) => setSoloPlayer(e.target.value)} className={INPUT}>
              {PLAYER_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name} ({balanceOf(name)} pts)
                </option>
              ))}
            </select>
            {balanceOf(soloPlayer) < reward.cost && (
              <span className="text-xs text-rose-400">
                {soloPlayer} only has {balanceOf(soloPlayer)} points — needs {reward.cost}.
              </span>
            )}
          </label>
        ) : (
          <div className="flex flex-col gap-2">
            {PLAYER_NAMES.map((name) => {
              const checked = name in splitAmounts;
              return (
                <div key={name} className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => toggleContributor(name, e.target.checked)}
                  />
                  <span className="w-20">{name}</span>
                  <span className="text-xs text-slate-500">({balanceOf(name)} pts)</span>
                  {checked && (
                    <input
                      type="number"
                      min={0}
                      value={splitAmounts[name]}
                      onChange={(e) =>
                        setSplitAmounts((prev) => ({ ...prev, [name]: parseInt(e.target.value, 10) || 0 }))
                      }
                      className={`ml-auto w-20 rounded-lg border bg-white/5 px-2 py-1 text-slate-100 ${
                        splitAmounts[name] > balanceOf(name) ? "border-rose-400 text-rose-400" : "border-white/10"
                      }`}
                    />
                  )}
                </div>
              );
            })}
            {splitContributors.some((p) => splitAmounts[p] > balanceOf(p)) && (
              <p className="text-xs text-rose-400">
                {splitContributors
                  .filter((p) => splitAmounts[p] > balanceOf(p))
                  .map((p) => `${p} only has ${balanceOf(p)} pts`)
                  .join(", ")}
              </p>
            )}
            <div className="flex items-center justify-between text-xs">
              <button type="button" onClick={distributeEvenly} className="text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200">
                Split evenly
              </button>
              <span className={splitTotal === reward.cost ? "text-emerald-400" : "text-slate-500"}>
                {splitTotal} / {reward.cost} pts allocated
              </span>
            </div>
          </div>
        )}

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
          {submitting ? "Redeeming…" : "Confirm redemption"}
        </Button>
      </div>
    </Modal>
  );
}
