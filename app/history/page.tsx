"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { HistoryFeed } from "@/components/history/HistoryFeed";
import { PersonFilter } from "@/components/history/PersonFilter";
import { HEADING_GRADIENT } from "@/lib/theme";

export default function HistoryPage() {
  const { state, loading } = useAppState();
  const { whoAmI } = usePlayer();
  const [filterPlayer, setFilterPlayer] = useState<string | null>(whoAmI);

  if (loading) return <p className="text-slate-400">Loading…</p>;
  if (!state) return null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>History Log</h1>
        <p className="text-slate-400">Everything that&apos;s happened, in one feed.</p>
      </div>
      <PersonFilter value={filterPlayer} onChange={setFilterPlayer} />
      <HistoryFeed entries={state.history} filterPlayer={filterPlayer} />
    </div>
  );
}
