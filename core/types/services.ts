export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  icon_url: string | null;
  short_description: string | null;
  detailed_description: string | null;
  starting_price: number | null;
  features: string[];
  estimated_delivery_time: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceFAQ {
  id: string;
  service_id: string;
  question: string;
  answer: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServicePackage {
  id: string;
  service_id: string | null;
  service_ids?: string[];
  name: string;
  price: number;
  description: string | null;
  features: string[];
  is_popular: boolean;
  is_public: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceWithRelations extends Service {
  category: ServiceCategory | null;
  packages: ServicePackage[];
  faqs: ServiceFAQ[];
  portfolios?: any[]; // Simplified for now, or you can import PortfolioProject
}

export interface ServicePackageWithRelations extends ServicePackage {
  service: Service | null;
  services?: Service[];
}

export interface ServiceFAQWithRelations extends ServiceFAQ {
  service: Service | null;
}

export type ActionState = {
  success?: boolean;
  error?: string;
  message?: string;
};
