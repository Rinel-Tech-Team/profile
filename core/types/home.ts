// ─── Domain Layer: Home Settings Types ───

export type SectionStatus = "visible" | "hidden";

export type HeroSettings = {
  headline: string;
  subheadline: string;
  cta_text: string;
  cta_link: string;
  background_url: string;
  background_video_url?: string;
  status: SectionStatus;
};

export type AboutSettings = {
  description: string;
  vision: string;
  mission: string;
  project_count: number;
  client_count: number;
  experience_years: number;
  image_url: string;
  status: SectionStatus;
};

export type FeaturedServicesSettings = {
  section_title: string;
  section_description: string;
  service_ids: string[];
  status: SectionStatus;
};

export type FeaturedPortfolioSettings = {
  section_title: string;
  section_description: string;
  project_ids: string[];
  max_items: number;
  status: SectionStatus;
};

export type TestimonialsSettings = {
  section_title: string;
  section_description: string;
  status: SectionStatus;
};

export type ContactSettings = {
  section_title: string;
  section_subtitle?: string;
  whatsapp_number: string;
  email: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  status: SectionStatus;
};

export type HomeSettings = {
  id: string; // 'draft' or 'published'
  hero: HeroSettings;
  about: AboutSettings;
  services: FeaturedServicesSettings;
  portfolio: FeaturedPortfolioSettings;
  testimonials: TestimonialsSettings;
  contact: ContactSettings;
  section_order: string[]; // e.g. ['hero', 'about', 'services', 'portfolio', 'testimonials', 'contact']
  updated_at: string;
};
