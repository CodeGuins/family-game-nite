"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { useAdmin } from "@/lib/admin/AdminContext";
import { PLAYER_NAMES } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { INPUT, PANEL } from "@/lib/theme";
import { NETWORK_ERROR, responseError } from "@/lib/api/responseError";

export function AdjustPointsForm() {
  const { isAdmin, authHeaders } = useAdmin();
  const { refetch } = useAppState();
  const [player, setPlayer] = useState<string>(PLAYER_NAMES[0]);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isAdmin) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(amount, 10);
    if (!Number.isFinite(parsed) || parsed === 0) {
      setMessage("Enter a non-zero whole number (use a minus sign to subtract).");
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/adjust-points", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ player, amount: parsed, reason }),
      });
      if (!res.ok) {
        setMessage(await responseError(res, "Failed to adjust points"));
      } else {
        setMessage("Adjustment applied.");
        setAmount("");
        setReason("");
        await refetch();
      }
    } catch {
      setMessage(NETWORK_ERROR);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`flex flex-col gap-3 p-5 ${PANEL}`}>
      <h3 className="font-bold text-slate-100">Manual Point Adjustment</h3>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
          Player
          <select value={player} onChange={(e) => setPlayer(e.target.value)} className={INPUT}>
            {PLAYER_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-300">
          Amount (+/-)
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 5 or -5"
            className={`w-28 ${INPUT}`}
          />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-slate-300">
          Reason
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Optional note"
            className={INPUT}
          />
        </label>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Applying…" : "Apply"}
        </Button>
      </div>
      {message && <p className="text-sm text-cyan-300">{message}</p>}
    </form>
  );
}
