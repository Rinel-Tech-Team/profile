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

// ═══════════════════════════════════════════════════════
// BUSINESS WORKFLOW TYPES (REQUESTS, CUSTOMERS, CONTRACTS)
// ═══════════════════════════════════════════════════════

export interface ServiceRequest {
  id: string;
  service_id: string | null;
  package_id: string | null;
  service_name: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  customer_whatsapp?: string | null;
  company_name?: string | null;
  project_title?: string | null;
  message?: string | null;
  budget_range?: string | null;
  timeline_preference?: string | null;
  concept_file_url?: string | null;
  status: "pending" | "approved" | "rejected" | "processed";
  created_at: string;
  updated_at: string;
}

export interface ServiceRequestWithRelations extends ServiceRequest {
  service?: Service | null;
  package?: ServicePackage | null;
}

export interface Customer {
  id: string;
  request_id: string | null;
  name: string;
  email: string;
  whatsapp?: string | null;
  company_name?: string | null;
  status: "active" | "completed" | "archived";
  created_at: string;
  updated_at: string;
}

export interface ProjectRequirement {
  id: string;
  customer_id: string;
  title: string;
  objective_scope: string | null;
  functional_requirements: string | null;
  technical_stack: string | null;
  deliverables: string | null;
  timeline_milestones: string | null;
  estimated_cost: string | null;
  status: "draft" | "completed";
  created_at: string;
  updated_at: string;
}

export interface ProjectContract {
  id: string;
  customer_id: string;
  requirement_id: string;
  contract_number: string;
  project_title: string;
  contract_value: string | null;
  scope_of_work: string | null;
  payment_terms: string | null;
  timeline_deliverables: string | null;
  intellectual_property_clause: string | null;
  warranty_maintenance_clause: string | null;
  first_party_name: string;
  second_party_name: string | null;
  status: "draft" | "active" | "completed";
  created_at: string;
  updated_at: string;
}

export interface CustomerWithRelations extends Customer {
  request?: ServiceRequest | null;
  requirements?: ProjectRequirement[];
  contracts?: ProjectContract[];
}

