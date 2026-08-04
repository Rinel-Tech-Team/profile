// ─── Presentation Layer: Zustand Portfolio Store ───
// Client-side state management untuk portfolio data

import { create } from "zustand";
import type {
  PortfolioCategory,
  PortfolioTechnology,
  PortfolioProjectWithRelations,
} from "@/core/types/portfolio";

// ─── Category Store ───

type CategoryState = {
  categories: PortfolioCategory[];
  isLoading: boolean;
};

type CategoryActions = {
  setCategories: (categories: PortfolioCategory[]) => void;
  setLoading: (loading: boolean) => void;
  addCategory: (category: PortfolioCategory) => void;
  updateCategory: (id: string, updated: Partial<PortfolioCategory>) => void;
  removeCategory: (id: string) => void;
};

export const useCategoryStore = create<CategoryState & CategoryActions>(
  (set) => ({
    categories: [],
    isLoading: false,

    setCategories: (categories) => set({ categories }),
    setLoading: (isLoading) => set({ isLoading }),
    addCategory: (category) =>
      set((state) => ({ categories: [...state.categories, category] })),
    updateCategory: (id, updated) =>
      set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...updated } : c,
        ),
      })),
    removeCategory: (id) =>
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      })),
  }),
);

// ─── Technology Store ───

type TechnologyState = {
  technologies: PortfolioTechnology[];
  isLoading: boolean;
};

type TechnologyActions = {
  setTechnologies: (technologies: PortfolioTechnology[]) => void;
  setLoading: (loading: boolean) => void;
  addTechnology: (technology: PortfolioTechnology) => void;
  updateTechnology: (id: string, updated: Partial<PortfolioTechnology>) => void;
  removeTechnology: (id: string) => void;
};

export const useTechnologyStore = create<TechnologyState & TechnologyActions>(
  (set) => ({
    technologies: [],
    isLoading: false,

    setTechnologies: (technologies) => set({ technologies }),
    setLoading: (isLoading) => set({ isLoading }),
    addTechnology: (technology) =>
      set((state) => ({ technologies: [...state.technologies, technology] })),
    updateTechnology: (id, updated) =>
      set((state) => ({
        technologies: state.technologies.map((t) =>
          t.id === id ? { ...t, ...updated } : t,
        ),
      })),
    removeTechnology: (id) =>
      set((state) => ({
        technologies: state.technologies.filter((t) => t.id !== id),
      })),
  }),
);

// ─── Project Store ───

type ProjectState = {
  projects: PortfolioProjectWithRelations[];
  isLoading: boolean;
  searchQuery: string;
  statusFilter: string;
  categoryFilter: string;
};

type ProjectActions = {
  setProjects: (projects: PortfolioProjectWithRelations[]) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string) => void;
  setCategoryFilter: (category: string) => void;
  removeProject: (id: string) => void;
};

export const useProjectStore = create<ProjectState & ProjectActions>(
  (set) => ({
    projects: [],
    isLoading: false,
    searchQuery: "",
    statusFilter: "all",
    categoryFilter: "all",

    setProjects: (projects) => set({ projects }),
    setLoading: (isLoading) => set({ isLoading }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setStatusFilter: (statusFilter) => set({ statusFilter }),
    setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
    removeProject: (id) =>
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
      })),
  }),
);
