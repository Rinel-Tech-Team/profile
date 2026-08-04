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
  activeDropdown: string | null;
  isModalOpen: boolean;
  editingProject: PortfolioProjectWithRelations | null;
  selectedTechIds: string[];
  selectedCategoryIds: string[];
  featuresList: string[];
  galleryItems: { url: string; file: File | null }[];
  thumbnailUrl: string | null;
  thumbnailFile: File | null;
};

type ProjectActions = {
  setProjects: (projects: PortfolioProjectWithRelations[]) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string) => void;
  setCategoryFilter: (category: string) => void;
  setActiveDropdown: (id: string | null) => void;
  setIsModalOpen: (isOpen: boolean) => void;
  setEditingProject: (project: PortfolioProjectWithRelations | null) => void;
  setSelectedTechIds: (ids: string[]) => void;
  toggleTechSelection: (id: string) => void;
  setSelectedCategoryIds: (ids: string[]) => void;
  toggleCategorySelection: (id: string) => void;
  setFeaturesList: (features: string[]) => void;
  addFeature: () => void;
  updateFeature: (index: number, value: string) => void;
  removeFeature: (index: number) => void;
  setGalleryItems: (items: { url: string; file: File | null }[]) => void;
  addGalleryItem: (url: string, file: File | null) => void;
  removeGalleryItem: (index: number) => void;
  setThumbnailUrl: (url: string | null) => void;
  setThumbnailFile: (file: File | null) => void;
  removeProject: (id: string) => void;
  resetForm: () => void;
};

export const useProjectStore = create<ProjectState & ProjectActions>(
  (set) => ({
    projects: [],
    isLoading: false,
    searchQuery: "",
    statusFilter: "all",
    categoryFilter: "all",
    activeDropdown: null,
    isModalOpen: false,
    editingProject: null,
    selectedTechIds: [],
    selectedCategoryIds: [],
    featuresList: [""],
    galleryItems: [],
    thumbnailUrl: null,
    thumbnailFile: null,

    setProjects: (projects) => set({ projects }),
    setLoading: (isLoading) => set({ isLoading }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setStatusFilter: (statusFilter) => set({ statusFilter }),
    setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
    setActiveDropdown: (activeDropdown) => set({ activeDropdown }),
    setIsModalOpen: (isModalOpen) => set({ isModalOpen }),
    setEditingProject: (editingProject) => set({ editingProject }),
    setSelectedTechIds: (selectedTechIds) => set({ selectedTechIds }),
    toggleTechSelection: (id) =>
      set((state) => ({
        selectedTechIds: state.selectedTechIds.includes(id)
          ? state.selectedTechIds.filter((techId) => techId !== id)
          : [...state.selectedTechIds, id],
      })),
    setSelectedCategoryIds: (selectedCategoryIds) => set({ selectedCategoryIds }),
    toggleCategorySelection: (id) =>
      set((state) => ({
        selectedCategoryIds: state.selectedCategoryIds.includes(id)
          ? state.selectedCategoryIds.filter((catId) => catId !== id)
          : [...state.selectedCategoryIds, id],
      })),
    setFeaturesList: (featuresList) => set({ featuresList }),
    addFeature: () => set((state) => ({ featuresList: [...state.featuresList, ""] })),
    updateFeature: (index, value) =>
      set((state) => {
        const newFeatures = [...state.featuresList];
        newFeatures[index] = value;
        return { featuresList: newFeatures };
      }),
    removeFeature: (index) =>
      set((state) => ({
        featuresList: state.featuresList.filter((_, i) => i !== index),
      })),
    setGalleryItems: (galleryItems) => set({ galleryItems }),
    addGalleryItem: (url, file) =>
      set((state) => ({ galleryItems: [...state.galleryItems, { url, file }] })),
    removeGalleryItem: (index) =>
      set((state) => ({
        galleryItems: state.galleryItems.filter((_, i) => i !== index),
      })),
    setThumbnailUrl: (thumbnailUrl) => set({ thumbnailUrl }),
    setThumbnailFile: (thumbnailFile) => set({ thumbnailFile }),
    removeProject: (id) =>
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
      })),
    resetForm: () =>
      set({
        isModalOpen: false,
        editingProject: null,
        selectedTechIds: [],
        selectedCategoryIds: [],
        featuresList: [""],
        galleryItems: [],
        thumbnailUrl: null,
        thumbnailFile: null,
      }),
  }),
);
