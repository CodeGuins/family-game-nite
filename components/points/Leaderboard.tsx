"use client";

import { Player } from "@/lib/types";
import { PANEL_REVEAL } from "@/lib/theme";

export function Leaderboard({ players, highlight }: { players: Player[]; highlight?: string | null }) {
  const sorted = [...players].sort((a, b) => b.pointTotal - a.pointTotal);
  const topScore = Math.max(...sorted.map((p) => p.pointTotal));
  const max = Math.max(1, topScore);
  // Trophy for everyone tied for the lead, and nobody until someone has
  // points — otherwise a 0–0 start crowned whoever sorted first (Dad).
  const isLeader = (p: Player) => topScore > 0 && p.pointTotal === topScore;

  return (
    <div className="flex flex-col gap-3">
      {sorted.map((player) => (
        <div
          key={player.name}
          className={`rounded-xl border p-4 ${
            player.name === highlight ? PANEL_REVEAL : "border-white/10 bg-white/2"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100">
              {isLeader(player) ? "🏆 " : ""}
              {player.name}
            </span>
            <span className="font-mono text-lg font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-300 to-fuchsia-300">
              {player.pointTotal} pts
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-white/10">
            <div
              className="h-2 rounded-full bg-linear-to-r from-fuchsia-500 to-cyan-400"
              style={{ width: `${(player.pointTotal / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
