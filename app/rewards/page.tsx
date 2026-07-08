"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { REWARDS, RewardTier } from "@/lib/constants";
import { RewardCard } from "@/components/rewards/RewardCard";
import { RedeemModal } from "@/components/rewards/RedeemModal";
import { HEADING_GRADIENT } from "@/lib/theme";

const TIER_ORDER: RewardTier["tier"][] = ["low", "medium", "high"];
const TIER_LABEL: Record<RewardTier["tier"], string> = { low: "Low Tier", medium: "Medium Tier", high: "High Tier" };

export default function RewardsPage() {
  const { state, loading, refetch } = useAppState();
  const { whoAmI } = usePlayer();
  const [selectedReward, setSelectedReward] = useState<RewardTier | null>(null);

  if (loading) return <p className="text-slate-400">Loading…</p>;
  if (!state) return null;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>Rewards Shop</h1>
        <p className="text-slate-400">Redeem solo, or pool points with others for a shared reward.</p>
      </div>

      {TIER_ORDER.map((tier) => (
        <div key={tier} className="flex flex-col gap-3">
          <h2 className="text-lg font-bold text-slate-300">{TIER_LABEL[tier]}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {REWARDS.filter((r) => r.tier === tier).map((reward) => (
              <RewardCard key={reward.name} reward={reward} onRedeem={() => setSelectedReward(reward)} />
            ))}
          </div>
        </div>
      ))}

      {selectedReward && (
        <RedeemModal
          reward={selectedReward}
          players={state.players}
          defaultPlayer={whoAmI}
          onClose={() => setSelectedReward(null)}
          onRedeemed={refetch}
        />
      )}
    </div>
  );
}
