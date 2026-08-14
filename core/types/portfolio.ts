// ─── Domain Layer: Portfolio Types ───
// Tipe-tipe yang digunakan untuk fitur portfolio

/** Status project portfolio */
export type ProjectStatus = "draft" | "published" | "archived";

/** Kategori portfolio dari database */
export type PortfolioCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

/** Teknologi dari database */
export type PortfolioTechnology = {
  id: string;
  name: string;
  slug: string;
  icon_url: string | null;
  created_at: string;
};

/** Gallery image dari database */
export type GalleryImage = {
  id: string;
  project_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
};

/** Project portfolio dari database (raw) */
export type PortfolioProject = {
  id: string;
  project_name: string;
  slug: string;
  short_description: string | null;
  thumbnail_url: string | null;
  features: string[];
  project_duration: string | null;
  live_url: string | null;
  github_url: string | null;
  status: ProjectStatus;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  view_count: number;
  client_id: string | null;
  created_at: string;
  updated_at: string;
};

/** Project portfolio dengan relasi (untuk display) */
export type PortfolioProjectWithRelations = PortfolioProject & {
  categories: PortfolioCategory[];
  technologies: PortfolioTechnology[];
  gallery_images: GalleryImage[];
  client?: {
    id: string;
    company_name: string;
    logo_url: string | null;
    website: string | null;
  } | null;
};

// ─── Server Action State Types ───

/** State untuk CRUD Category */
export type CategoryFormState = {
  error?: string;
  success?: boolean;
  message?: string;
} | null;

/** State untuk CRUD Technology */
export type TechnologyFormState = {
  error?: string;
  success?: boolean;
  message?: string;
} | null;

/** State untuk CRUD Project */
export type ProjectFormState = {
  error?: string;
  success?: boolean;
  message?: string;
} | null;
