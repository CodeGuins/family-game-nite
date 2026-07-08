"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { PLAYER_NAMES } from "@/lib/types";

const STORAGE_KEY = "fgn-who-am-i";

interface PlayerContextValue {
  whoAmI: string | null;
  setWhoAmI: (name: string | null) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [whoAmI, setWhoAmIState] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    // Reading a client-only storage API on mount; deliberately outside SSR.
    if (stored && (PLAYER_NAMES as readonly string[]).includes(stored)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWhoAmIState(stored);
    }
  }, []);

  const setWhoAmI = (name: string | null) => {
    if (name) localStorage.setItem(STORAGE_KEY, name);
    else localStorage.removeItem(STORAGE_KEY);
    setWhoAmIState(name);
  };

  return <PlayerContext.Provider value={{ whoAmI, setWhoAmI }}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
