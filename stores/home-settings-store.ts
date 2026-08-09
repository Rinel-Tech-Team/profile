import { create } from "zustand";
import type { HomeSettings } from "@/core/types/home";

type HomeSettingsState = {
  settings: HomeSettings | null;
  isHydrated: boolean;
  setSettings: (settings: HomeSettings) => void;
  updateSection: (section: keyof Omit<HomeSettings, "id" | "updated_at" | "section_order">, data: Record<string, unknown>) => void;
  updateOrder: (order: string[]) => void;
};

export const useHomeSettingsStore = create<HomeSettingsState>((set) => ({
  settings: null,
  isHydrated: false,
  setSettings: (settings) => set({ settings, isHydrated: true }),
  updateSection: (section, data) => 
    set((state) => {
      if (!state.settings) return state;
      return {
        settings: {
          ...state.settings,
          [section]: {
            ...state.settings[section],
            ...data
          }
        }
      };
    }),
  updateOrder: (order) =>
    set((state) => {
      if (!state.settings) return state;
      return {
        settings: {
          ...state.settings,
          section_order: order
        }
      };
    })
}));
