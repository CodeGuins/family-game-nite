"use client";

import { PLAYER_NAMES } from "@/lib/types";
import { INPUT } from "@/lib/theme";

export function PersonFilter({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  return (
    <select value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} className={`w-fit text-sm ${INPUT}`}>
      <option value="">Everyone</option>
      {PLAYER_NAMES.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
