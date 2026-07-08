"use client";

import { usePlayer } from "@/lib/player/PlayerContext";
import { PLAYER_NAMES } from "@/lib/types";

export function PlayerSwitcher() {
  const { whoAmI, setWhoAmI } = usePlayer();

  return (
    <select
      value={whoAmI ?? ""}
      onChange={(e) => setWhoAmI(e.target.value || null)}
      className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-sm text-slate-100 focus:border-fuchsia-400/60 focus:outline-none"
      aria-label="Who am I"
    >
      <option value="">Who are you?</option>
      {PLAYER_NAMES.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
