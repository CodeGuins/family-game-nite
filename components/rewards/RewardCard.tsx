"use client";

import { RewardTier } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PANEL, PANEL_HOVER, TEXT_MUTED } from "@/lib/theme";

const TIER_TONE = { low: "green", medium: "gold", high: "red" } as const;

export function RewardCard({ reward, onRedeem }: { reward: RewardTier; onRedeem: () => void }) {
  return (
    <div className={`flex flex-col gap-2 p-5 transition-colors ${PANEL} ${PANEL_HOVER}`}>
      <div className="flex items-center justify-between">
        <Badge tone={TIER_TONE[reward.tier]}>{reward.tier}</Badge>
        <span className="font-mono text-lg font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-300 to-fuchsia-300">
          {reward.cost} pts
        </span>
      </div>
      <h3 className="font-bold text-slate-100">{reward.name}</h3>
      <p className={`text-xs ${TEXT_MUTED}`}>{reward.pacing}</p>
      <Button className="mt-2" onClick={onRedeem}>
        Redeem
      </Button>
    </div>
  );
}
