"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppState } from "@/lib/types";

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
    try {
      const res = await fetch("/api/state");
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `Failed to load app state (HTTP ${res.status})`);
      }
      const data = (await res.json()) as AppState;
      setState(data);
      // Cleared only on success, so the error screen stays put while retrying.
      setError(null);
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
    <AppStateContext.Provider value={{ state, loading, error, refetch }}>{children}</AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
