export interface ClientIndustry {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Client {
  id: string;
  company_name: string;
  logo_url: string | null;
  industry_id: string | null;
  website: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface ClientWithRelations extends Client {
  industry: ClientIndustry | null;
  project_count: number;
}

export interface ClientTestimonial {
  id: string;
  client_id: string;
  content: string;
  rating: number;
  is_public: boolean;
  author_name?: string | null;
  author_position?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientTestimonialWithRelations extends ClientTestimonial {
  client: Client | null;
}

export type ClientIndustryFormState = {
  success?: boolean;
  error?: string;
  message?: string;
};

export type ClientFormState = {
  success?: boolean;
  error?: string;
  message?: string;
};

export type ClientTestimonialFormState = {
  success?: boolean;
  error?: string;
  message?: string;
};
