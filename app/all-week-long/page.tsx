"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { PLAYER_NAMES } from "@/lib/types";
import { ChallengeSpinner } from "@/components/all-week-long/ChallengeSpinner";
import { HEADING_GRADIENT, INPUT } from "@/lib/theme";

export default function AllWeekLongPage() {
  const { loading } = useAppState();
  const { whoAmI } = usePlayer();
  const [selectedPlayer, setSelectedPlayer] = useState<string>(whoAmI ?? PLAYER_NAMES[0]);

  if (loading) return <p className="text-slate-400">Loading…</p>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>All Week Long</h1>
        <p className="text-slate-400">
          Standing challenges you can attempt anytime during the week — not just at scheduled game night.
        </p>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
        Player
        <select
          value={selectedPlayer}
          onChange={(e) => setSelectedPlayer(e.target.value)}
          className={`w-fit ${INPUT}`}
        >
          {PLAYER_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <ChallengeSpinner key={selectedPlayer} player={selectedPlayer} challengeTypeId="avgn" />
    </div>
  );
}
