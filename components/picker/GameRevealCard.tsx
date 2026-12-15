"use client";

import { GameCategory } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { GameArt } from "@/components/ui/GameArt";
import { PANEL_REVEAL } from "@/lib/theme";

export function GameRevealCard({
  category,
  game,
  onReroll,
  secondaryLabel = "Choose a different category",
  onSecondaryAction,
}: {
  category: GameCategory;
  game: { name: string; winCondition: string };
  // Re-rolls are unlimited; the family decides when enough is enough.
  onReroll: () => void;
  secondaryLabel?: string;
  onSecondaryAction: () => void;
}) {
  return (
    <div className={`flex flex-col gap-4 p-6 ${PANEL_REVEAL}`}>
      <Badge tone="gold">{category.name}</Badge>
      <GameArt gameName={game.name} />
      <div>
        <h3 className="text-3xl font-black text-slate-100">{game.name}</h3>
        <p className="mt-1 text-sm text-slate-400">Win condition: {game.winCondition}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onReroll}>
          Re-roll
        </Button>
        <Button variant="ghost" onClick={onSecondaryAction}>
          {secondaryLabel}
        </Button>
      </div>
    </div>
  );
}
