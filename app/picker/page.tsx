"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { GameCategory } from "@/lib/types";
import { pickRandomGame } from "@/lib/pickRandomGame";
import { CategoryGrid } from "@/components/picker/CategoryGrid";
import { GameRevealCard } from "@/components/picker/GameRevealCard";
import { LogResultForm } from "@/components/picker/LogResultForm";
import { HEADING_GRADIENT } from "@/lib/theme";

export default function PickerPage() {
  const { state, loading } = useAppState();
  const [category, setCategory] = useState<GameCategory | null>(null);
  const [game, setGame] = useState<{ name: string; winCondition: string } | null>(null);

  if (loading) return <p className="text-slate-400">Loading…</p>;
  if (!state) return null;

  const handleSelectCategory = (c: GameCategory) => {
    setCategory(c);
    setGame(pickRandomGame(c));
  };

  const handleReroll = () => {
    if (!category) return;
    setGame(pickRandomGame(category));
  };

  const handleChangeCategory = () => {
    setCategory(null);
    setGame(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className={`text-3xl font-black ${HEADING_GRADIENT}`}>Game Picker</h1>
        <p className="text-slate-400">Pick a category, then let the spinner choose your game.</p>
      </div>

      {!category || !game ? (
        <CategoryGrid categories={state.gameList} onSelect={handleSelectCategory} />
      ) : (
        <GameRevealCard
          category={category}
          game={game}
          onReroll={handleReroll}
          onSecondaryAction={handleChangeCategory}
        />
      )}

      <LogResultForm key={`${category?.id ?? ""}-${game?.name ?? ""}`} defaultCategoryId={category?.id} defaultGameName={game?.name} />
    </div>
  );
}
