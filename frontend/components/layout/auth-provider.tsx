"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { clearAuth, readStoredUser, type AuthUser } from "@/lib/api";

type AuthContextValue = {
  user: AuthUser | null;
  signedIn: boolean;
  refresh: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const refresh = () => setUser(readStoredUser());

  useEffect(() => {
    refresh();
    window.addEventListener("talentos-auth-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("talentos-auth-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      signedIn: Boolean(user),
      refresh,
      logout: () => {
        clearAuth();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}
