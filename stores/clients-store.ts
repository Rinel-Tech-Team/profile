import { create } from "zustand";

interface ClientsState {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  
  industrySearchTerm: string;
  setIndustrySearchTerm: (term: string) => void;
  
  testimonialSearchTerm: string;
  setTestimonialSearchTerm: (term: string) => void;
  
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
  
  isDeleteModalOpen: boolean;
  setIsDeleteModalOpen: (isOpen: boolean) => void;
}

export const useClientsStore = create<ClientsState>((set) => ({
  searchTerm: "",
  setSearchTerm: (term) => set({ searchTerm: term }),
  
  industrySearchTerm: "",
  setIndustrySearchTerm: (term) => set({ industrySearchTerm: term }),
  
  testimonialSearchTerm: "",
  setTestimonialSearchTerm: (term) => set({ testimonialSearchTerm: term }),
  
  isModalOpen: false,
  setIsModalOpen: (isOpen) => set({ isModalOpen: isOpen }),
  
  isDeleteModalOpen: false,
  setIsDeleteModalOpen: (isOpen) => set({ isDeleteModalOpen: isOpen }),
}));
