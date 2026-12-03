"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, getToken, SESSION_ENDED, setToken, type User } from "@/lib/api";

type Ctx = { user: User | null; ready: boolean; setSession: (token: string, user: User) => void; logout: (to?: string) => void };
const AuthCtx = createContext<Ctx>({ user: null, ready: false, setSession: () => {}, logout: () => {} });
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const check = getToken()
      ? api<{ user: User }>("/api/auth/me")
          .then((r) => setUser(r.user))
          .catch((e) => {
            if ((e as ApiError).status === 401) setToken(null);
          })
      : Promise.resolve();
    check.finally(() => setReady(true));
  }, []);

  const logout = useCallback(
    (to = "/") => {
      setToken(null);
      setUser(null);
      router.replace(to);
    },
    [router]
  );

  useEffect(() => {
    const ended = () => logout("/login?ended=1");
    window.addEventListener(SESSION_ENDED, ended);
    return () => window.removeEventListener(SESSION_ENDED, ended);
  }, [logout]);

  const setSession = useCallback((token: string, u: User) => {
    setToken(token);
    setUser(u);
  }, []);

  return <AuthCtx.Provider value={{ user, ready, setSession, logout }}>{children}</AuthCtx.Provider>;
}

/** Wrap signed-in pages: sends visitors to /login and shows a calm skeleton meanwhile. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [ready, user, router]);
  if (!ready || !user)
    return (
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6" aria-busy="true">
        <div className="skeleton h-9 w-56" />
        <div className="skeleton mt-6 h-32" />
        <div className="skeleton mt-4 h-64" />
      </main>
    );
  return <>{children}</>;
}
