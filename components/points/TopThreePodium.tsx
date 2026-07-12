"use client";

import { Player } from "@/lib/types";
import { PANEL, TEXT_MUTED } from "@/lib/theme";

function bagSizeClass(points: number, maxPoints: number): string {
  const ratio = maxPoints > 0 ? points / maxPoints : 0;
  if (ratio >= 0.85) {
    return "text-[3.4rem]";
  }
  if (ratio >= 0.65) {
    return "text-[3rem]";
  }
  if (ratio >= 0.45) {
    return "text-[2.6rem]";
  }
  if (ratio >= 0.25) {
    return "text-[2.2rem]";
  }
  return "text-[1.8rem]";
}

export function TopThreePodium({ players }: { players: Player[] }) {
  const sorted = [...players].sort((a, b) => b.pointTotal - a.pointTotal || a.name.localeCompare(b.name));
  const maxPoints = Math.max(1, ...sorted.map((p) => p.pointTotal));

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-black text-slate-100">Point Bags</h2>
        <p className={TEXT_MUTED}>The more points a player has, the bigger their money bag.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((player) => (
          <article key={player.name} className={`${PANEL} flex items-center gap-4 p-4`}>
            <span className={`${bagSizeClass(player.pointTotal, maxPoints)} leading-none`} aria-hidden>
              💰
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-100">{player.name}</p>
              <p className="text-sm text-cyan-200">{player.pointTotal} pts</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
