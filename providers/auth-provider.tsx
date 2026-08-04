// ─── Presentation Layer: Auth Provider ───
// Meng-hydrate Zustand store dari server session data
// Digunakan di layout untuk sinkronisasi server → client

"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthUser } from "@/core/types/auth";

type AuthProviderProps = {
  /** User data dari server session (null jika belum login) */
  user: AuthUser | null;
  children: React.ReactNode;
};

export function AuthProvider({ user, children }: AuthProviderProps) {
  const { setUser, setHydrated } = useAuthStore();

  useEffect(() => {
    setUser(user);
    setHydrated();
  }, [user, setUser, setHydrated]);

  return <>{children}</>;
}
