"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ADMIN_USERNAME } from "@/lib/constants";

const STORAGE_KEY = "fgn-admin-password";

interface AdminContextValue {
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  authHeaders: () => Record<string, string>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [password, setPassword] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    // Reading a client-only storage API on mount; deliberately outside SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setPassword(stored);
  }, []);

  const login = async (username: string, candidatePassword: string): Promise<boolean> => {
    if (username !== ADMIN_USERNAME) return false;
    // Verify against the server so a wrong password never gets treated as "logged in".
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "x-admin-password": candidatePassword },
    });
    if (!res.ok) return false;
    sessionStorage.setItem(STORAGE_KEY, candidatePassword);
    setPassword(candidatePassword);
    return true;
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setPassword(null);
  };

  const authHeaders = (): Record<string, string> => (password ? { "x-admin-password": password } : {});

  return (
    <AdminContext.Provider value={{ isAdmin: Boolean(password), login, logout, authHeaders }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
