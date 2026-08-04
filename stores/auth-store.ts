// ─── Presentation Layer: Zustand Auth Store ───
// Client-side state management untuk auth user data

import { create } from "zustand";
import type { AuthUser } from "@/core/types/auth";

type AuthState = {
  /** Data user yang sedang login (null jika belum login) */
  user: AuthUser | null;

  /** Apakah store sudah di-hydrate dari server */
  isHydrated: boolean;
};

type AuthActions = {
  /** Set user data (dipanggil oleh AuthProvider setelah server session dibaca) */
  setUser: (user: AuthUser | null) => void;

  /** Tandai store sudah di-hydrate */
  setHydrated: () => void;

  /** Reset store (dipanggil saat logout) */
  clearUser: () => void;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  // State
  user: null,
  isHydrated: false,

  // Actions
  setUser: (user) => set({ user }),
  setHydrated: () => set({ isHydrated: true }),
  clearUser: () => set({ user: null }),
}));
