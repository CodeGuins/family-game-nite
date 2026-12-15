"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { Button } from "@/components/ui/Button";
import { ALERT_ERROR, PANEL, TEXT_MUTED } from "@/lib/theme";

// Wraps every page's content. Without app state nothing on a page works
// (Home's spin button silently no-ops, the Game Picker renders nothing), so
// when the initial load fails, show that plainly in place of the page rather
// than a UI that looks alive but is dead.
export function AppStateGate({ children }: { children: React.ReactNode }) {
  const { state, error, refetch } = useAppState();
  const [retrying, setRetrying] = useState(false);

  if (error && !state) {
    const retry = async () => {
      setRetrying(true);
      try {
        await refetch();
      } finally {
        setRetrying(false);
      }
    };

    return (
      <div role="alert" className={`mx-auto flex max-w-2xl flex-col items-start gap-4 p-6 ${PANEL}`}>
        <h1 className="text-2xl font-black text-slate-100">Game night data couldn&apos;t load</h1>
        <p className={TEXT_MUTED}>
          Nothing on this page will work until it does. If this keeps happening, the server&apos;s storage needs
          attention:
        </p>
        <p className={`w-full ${ALERT_ERROR}`}>{error}</p>
        <Button onClick={retry} disabled={retrying}>
          {retrying ? "Retrying…" : "Try again"}
        </Button>
      </div>
    );
  }

  return (
    <>
      {error && (
        // State loaded earlier but a later refresh failed: keep the page usable
        // but say the numbers may be stale.
        <p role="alert" className={`mb-6 ${ALERT_ERROR}`}>
          Couldn&apos;t refresh game night data, so what you see may be out of date: {error}
        </p>
      )}
      {children}
    </>
  );
}
