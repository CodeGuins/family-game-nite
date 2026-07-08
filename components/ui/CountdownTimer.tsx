"use client";

import { useEffect, useState } from "react";
import { getNextGameNight } from "@/lib/nextGameNight";

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export function CountdownTimer() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // Establishes the client-only clock tick; deliberately outside SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  const target = getNextGameNight(now);
  const { days, hours, minutes, seconds } = formatDuration(target.getTime() - now.getTime());

  return (
    <div className="flex items-baseline gap-3 text-center sm:gap-5">
      {[
        { label: "days", value: days },
        { label: "hrs", value: hours },
        { label: "min", value: minutes },
        { label: "sec", value: seconds },
      ].map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center">
          <span className="text-5xl font-black tabular-nums text-transparent bg-clip-text bg-linear-to-b from-cyan-200 to-fuchsia-400 filter-[drop-shadow(0_0_12px_rgba(232,121,249,0.65))]">
            {value.toString().padStart(2, "0")}
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-fuchsia-200/70">{label}</span>
        </div>
      ))}
    </div>
  );
}
