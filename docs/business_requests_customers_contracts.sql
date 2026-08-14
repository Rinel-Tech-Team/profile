-- ═══════════════════════════════════════════════════════
-- SERVICE REQUESTS, CUSTOMERS, REQUIREMENTS & CONTRACTS
-- ═══════════════════════════════════════════════════════

-- ALTER TABLE MIGRATION (Jalankan SEMUA perintah ini di Supabase SQL Editor jika tabel service_requests sudah ada sebelumnya):
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS service_id UUID REFERENCES services(id) ON DELETE SET NULL;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS package_id UUID REFERENCES service_packages(id) ON DELETE SET NULL;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS service_name VARCHAR(255);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(50);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS customer_whatsapp VARCHAR(50);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS company_name VARCHAR(255);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS project_title VARCHAR(255);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS budget_range VARCHAR(100);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS timeline_preference VARCHAR(100);
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS concept_file_url TEXT;

-- 1. Service Requests (Public Order / Request Submissions)
CREATE TABLE IF NOT EXISTS service_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  package_id UUID REFERENCES service_packages(id) ON DELETE SET NULL,
  service_name VARCHAR(255),
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(50),
  customer_whatsapp VARCHAR(50),
  company_name VARCHAR(255),
  project_title VARCHAR(255),
  message TEXT,
  budget_range VARCHAR(100),
  timeline_preference VARCHAR(100),
  concept_file_url TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, processed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Customers Table (Converted from Processed Service Requests)
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id UUID REFERENCES service_requests(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  whatsapp VARCHAR(50),
  company_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active', -- active, completed, archived
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Project Requirements (PRD / Requirement Gathering per Customer)
CREATE TABLE IF NOT EXISTS project_requirements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  objective_scope TEXT,
  functional_requirements TEXT,
  technical_stack TEXT,
  deliverables TEXT,
  timeline_milestones TEXT,
  estimated_cost VARCHAR(100),
  status VARCHAR(50) DEFAULT 'draft', -- draft, completed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Project Contracts (Kontrak Kerja Sama per Requirement)
CREATE TABLE IF NOT EXISTS project_contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  requirement_id UUID REFERENCES project_requirements(id) ON DELETE CASCADE,
  contract_number VARCHAR(100) NOT NULL UNIQUE,
  project_title VARCHAR(255) NOT NULL,
  contract_value VARCHAR(100),
  scope_of_work TEXT,
  payment_terms TEXT,
  timeline_deliverables TEXT,
  intellectual_property_clause TEXT,
  warranty_maintenance_clause TEXT,
  first_party_name VARCHAR(255) DEFAULT 'Rinel Tech Nusantara',
  second_party_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'draft', -- draft, active, completed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
