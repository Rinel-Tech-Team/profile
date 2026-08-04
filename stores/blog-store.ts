import { create } from "zustand";

type BlogStore = {
  // Modal state
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  
  // Tag Selection
  selectedTagIds: string[];
  setSelectedTagIds: (ids: string[]) => void;
  toggleTagSelection: (id: string) => void;

  // Category Selection
  selectedCategoryIds: string[];
  setSelectedCategoryIds: (ids: string[]) => void;
  toggleCategorySelection: (id: string) => void;

  // Author Name
  authorName: string;
  setAuthorName: (name: string) => void;

  // Editor Content
  editorContent: string;
  setEditorContent: (content: string) => void;

  // Featured Image
  featuredImageUrl: string | null;
  setFeaturedImageUrl: (url: string | null) => void;
  featuredImageFile: File | null;
  setFeaturedImageFile: (file: File | null) => void;

  resetForm: () => void;
};

export const useBlogStore = create<BlogStore>((set) => ({
  isModalOpen: false,
  setIsModalOpen: (open) => set({ isModalOpen: open }),

  selectedTagIds: [],
  setSelectedTagIds: (ids) => set({ selectedTagIds: ids }),
  toggleTagSelection: (id) =>
    set((state) => ({
      selectedTagIds: state.selectedTagIds.includes(id)
        ? state.selectedTagIds.filter((t) => t !== id)
        : [...state.selectedTagIds, id],
    })),

  selectedCategoryIds: [],
  setSelectedCategoryIds: (ids) => set({ selectedCategoryIds: ids }),
  toggleCategorySelection: (id) =>
    set((state) => ({
      selectedCategoryIds: state.selectedCategoryIds.includes(id)
        ? state.selectedCategoryIds.filter((c) => c !== id)
        : [...state.selectedCategoryIds, id],
    })),

  authorName: "Rinel Tech Team",
  setAuthorName: (name) => set({ authorName: name }),

  editorContent: "",
  setEditorContent: (content) => set({ editorContent: content }),

  featuredImageUrl: null,
  setFeaturedImageUrl: (url) => set({ featuredImageUrl: url }),
  featuredImageFile: null,
  setFeaturedImageFile: (file) => set({ featuredImageFile: file }),

  resetForm: () =>
    set({
      selectedTagIds: [],
      selectedCategoryIds: [],
      editorContent: "",
      featuredImageUrl: null,
      featuredImageFile: null,
      authorName: "Rinel Tech Team",
    }),
}));
