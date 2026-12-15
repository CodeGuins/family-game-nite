"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppState } from "@/lib/types";
import { ALERT_ERROR } from "@/lib/theme";

interface AppStateContextValue {
  state: AppState | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/state");
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "Failed to load app state");
      }
      const data = (await res.json()) as AppState;
      setState(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetch-on-mount; refetch() is also invoked imperatively after mutations.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
  }, [refetch]);

  return (
    <AppStateContext.Provider value={{ state, loading, error, refetch }}>
      {error && (
        <div role="alert" className="mx-auto mt-4 w-full max-w-5xl px-4">
          <p className={ALERT_ERROR}>
            Couldn&apos;t load game night data: {error}
          </p>
        </div>
      )}
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
