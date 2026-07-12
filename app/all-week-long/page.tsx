"use client";

import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { PLAYER_NAMES } from "@/lib/types";
import { ChallengeSpinner } from "@/components/all-week-long/ChallengeSpinner";
import { AvgnCardPicker } from "@/components/all-week-long/AvgnCardPicker";
import { TopThreePodium } from "@/components/points/TopThreePodium";
import { HEADING_GRADIENT, INPUT } from "@/lib/theme";

export default function AllWeekLongPage() {
  const { state, loading } = useAppState();
  const { whoAmI, setWhoAmI } = usePlayer();

  if (loading) {
    return <p className="text-slate-400">Loading…</p>;
  }

  if (!state) {
    return null;
  }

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
          value={whoAmI ?? ""}
          onChange={(e) => setWhoAmI(e.target.value || null)}
          className={`w-fit ${INPUT}`}
        >
          <option value="">Who are you?</option>
          {PLAYER_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      {whoAmI ? (
        <>
          <ChallengeSpinner key={whoAmI} player={whoAmI} challengeTypeId="avgn" />
          <AvgnCardPicker player={whoAmI} />
        </>
      ) : (
        <p className="text-slate-400">Select a player to spin an All Week Long challenge.</p>
      )}

        <TopThreePodium players={state.players} />
    </div>
  );
}
