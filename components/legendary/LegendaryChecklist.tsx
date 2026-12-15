"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { useAdmin } from "@/lib/admin/AdminContext";
import { LegendaryCategory, PLAYER_NAMES } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ALERT_ERROR, INPUT, PANEL, TEXT_MUTED } from "@/lib/theme";
import { NETWORK_ERROR, responseError } from "@/lib/api/responseError";

const CATEGORY_LABEL: Record<LegendaryCategory, string> = {
  "1cc": "1-Credit Clear",
  avgn: "AVGN Beat It For Real",
  other: "Other",
};

export function LegendaryChecklist() {
  const { state, refetch } = useAppState();
  const { isAdmin, authHeaders } = useAdmin();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<LegendaryCategory>("other");
  const [error, setError] = useState<string | null>(null);

  if (!state) return null;
  const { achievements, completions } = state.legendaryProgress;

  const toggle = async (achievementId: string, player: string) => {
    const key = `${achievementId}-${player}`;
    setBusyKey(key);
    setError(null);
    try {
      const res = await fetch("/api/legendary-toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ achievementId, player }),
      });
      if (res.ok) await refetch();
      else setError(await responseError(res, `Couldn't update ${player}'s completion`));
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setBusyKey(null);
    }
  };

  const addAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setError(null);
    try {
      const res = await fetch("/api/legendary-add", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ title: newTitle, category: newCategory }),
      });
      if (res.ok) {
        setNewTitle("");
        setNewCategory("other");
        setShowAddForm(false);
        await refetch();
      } else {
        setError(await responseError(res, "Couldn't add the achievement"));
      }
    } catch {
      setError(NETWORK_ERROR);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className={`overflow-x-auto ${PANEL}`}>
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/3">
              <th className="p-3 text-left font-semibold text-slate-200">Achievement</th>
              {PLAYER_NAMES.map((p) => (
                <th key={p} className="p-3 text-center font-semibold text-slate-200">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {achievements.map((a) => (
              <tr key={a.id} className="border-b border-white/5 last:border-0">
                <td className="p-3">
                  <div className="font-medium text-slate-100">{a.title}</div>
                  <div className={`flex gap-2 text-xs ${TEXT_MUTED}`}>
                    <Badge tone="gold">{CATEGORY_LABEL[a.category]}</Badge>
                    <span>{a.points} pts</span>
                  </div>
                </td>
                {PLAYER_NAMES.map((player) => {
                  const done = Boolean(completions[a.id]?.[player]);
                  const key = `${a.id}-${player}`;
                  return (
                    <td key={player} className="p-3 text-center">
                      <button
                        disabled={!isAdmin || busyKey === key}
                        onClick={() => toggle(a.id, player)}
                        aria-label={`${done ? "Unmark" : "Mark"} ${a.title} complete for ${player}`}
                        className={`h-7 w-7 rounded-md border text-lg leading-none ${
                          done
                            ? "border-emerald-400 bg-emerald-500 text-white shadow-[0_0_10px_rgba(52,211,153,0.5)]"
                            : "border-white/15 bg-white/5"
                        } ${!isAdmin ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                      >
                        {done ? "✓" : ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && (
        <p role="alert" className={ALERT_ERROR}>
          {error}
        </p>
      )}

      {!isAdmin && <p className={`text-sm ${TEXT_MUTED}`}>Admin login required to check off achievements.</p>}

      {isAdmin && (
        <div>
          {showAddForm ? (
            <form onSubmit={addAchievement} className={`flex flex-col gap-3 p-4 ${PANEL}`}>
              <input
                type="text"
                placeholder="Achievement title (e.g. 1CC: Contra)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className={`${INPUT} text-sm`}
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as LegendaryCategory)}
                className={`w-fit ${INPUT} text-sm`}
              >
                <option value="1cc">1-Credit Clear</option>
                <option value="avgn">AVGN Beat It For Real</option>
                <option value="other">Other</option>
              </select>
              <div className="flex gap-2">
                <Button type="submit">Add achievement</Button>
                <Button type="button" variant="ghost" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="secondary" onClick={() => setShowAddForm(true)}>
              + Add a new Legendary goal
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
