"use client";

import { GameCategory } from "@/lib/types";
import { PANEL, PANEL_HOVER, TEXT_MUTED } from "@/lib/theme";

export function CategoryGrid({
  categories,
  onSelect,
}: {
  categories: GameCategory[];
  onSelect: (category: GameCategory) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelect(category)}
          className={`${PANEL} ${PANEL_HOVER} p-5 text-left transition-colors`}
        >
          <h3 className="font-bold text-slate-100">{category.name}</h3>
          <p className={`mt-1 text-xs ${TEXT_MUTED}`}>{category.games.length} games</p>
        </button>
      ))}
    </div>
  );
}
