"use client";

import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { Leaderboard } from "@/components/points/Leaderboard";
import { AdjustPointsForm } from "@/components/points/AdjustPointsForm";
import { LogResultForm } from "@/components/picker/LogResultForm";
import { HEADING_GRADIENT } from "@/lib/theme";

export default function PointsPage() {
  const { state, loading } = useAppState();
  const { whoAmI } = usePlayer();

  if (loading) return <p className="text-slate-400">Loading…</p>;
  if (!state) return null;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>Points / Leaderboard</h1>
        <p className="text-slate-400">Individual point banks — everyone tracks their own total.</p>
      </div>

      <Leaderboard players={state.players} highlight={whoAmI} />

      <LogResultForm />
      <AdjustPointsForm />
    </div>
  );
}
