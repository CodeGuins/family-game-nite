"use client";

import { HistoryEntry } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { PANEL, TEXT_MUTED } from "@/lib/theme";

function describe(entry: HistoryEntry): { headline: string; detail: string } {
  switch (entry.type) {
    case "game-result": {
      const winners = entry.results.filter((r) => r.outcome === "win").map((r) => r.player);
      const participants = entry.results.filter((r) => r.outcome === "participate").map((r) => r.player);
      const parts: string[] = [];
      if (winners.length) parts.push(`Winner${winners.length > 1 ? "s" : ""}: ${winners.join(", ")}`);
      if (participants.length) parts.push(`Participated: ${participants.join(", ")}`);
      return {
        headline: `${entry.categoryName} — ${entry.gameName}${entry.tournament ? " (tournament)" : ""}`,
        detail: parts.join(" · "),
      };
    }
    case "avgn-complete":
      return { headline: `AVGN Challenge Complete — ${entry.gameTitle}`, detail: `${entry.player} (+${entry.points})` };
    case "legendary-complete":
      return {
        headline: `Legendary — ${entry.achievementTitle}`,
        detail: `${entry.player} (${entry.reversed ? "-" : "+"}${entry.points})${entry.reversed ? " — unmarked" : ""}`,
      };
    case "point-adjust":
      return {
        headline: "Manual point adjustment",
        detail: `${entry.player}: ${entry.amount > 0 ? "+" : ""}${entry.amount} — ${entry.reason}`,
      };
    case "reward-redeem":
      return {
        headline: `Redeemed: ${entry.rewardName}`,
        detail: entry.contributions.map((c) => `${c.player} (-${c.amount})`).join(", "),
      };
  }
}

function involvesPlayer(entry: HistoryEntry, player: string): boolean {
  switch (entry.type) {
    case "game-result":
      return entry.results.some((r) => r.player === player);
    case "avgn-complete":
    case "legendary-complete":
    case "point-adjust":
      return entry.player === player;
    case "reward-redeem":
      return entry.contributions.some((c) => c.player === player);
  }
}

export function HistoryFeed({ entries, filterPlayer }: { entries: HistoryEntry[]; filterPlayer: string | null }) {
  const filtered = filterPlayer ? entries.filter((e) => involvesPlayer(e, filterPlayer)) : entries;

  if (filtered.length === 0) {
    return <p className={TEXT_MUTED}>No activity yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {filtered.map((entry) => {
        const { headline, detail } = describe(entry);
        return (
          <li key={entry.id} className={`p-4 ${PANEL}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-100">{headline}</span>
              <Badge>{new Date(entry.timestamp).toLocaleDateString()}</Badge>
            </div>
            {detail && <p className={`mt-1 text-sm ${TEXT_MUTED}`}>{detail}</p>}
          </li>
        );
      })}
    </ul>
  );
}
