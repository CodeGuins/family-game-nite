"use client";

import { useAppState } from "@/lib/state/AppStateContext";
import { LegendaryChecklist } from "@/components/legendary/LegendaryChecklist";
import { HEADING_GRADIENT } from "@/lib/theme";

export default function LegendaryPage() {
  const { loading } = useAppState();
  if (loading) return <p className="text-slate-400">Loading…</p>;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>Legendary Board</h1>
        <p className="text-slate-400">
          Big, no-expiration goals worth 60 points each — always available, no spinner involved.
        </p>
      </div>
      <LegendaryChecklist />
    </div>
  );
}
