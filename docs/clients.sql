-- 1. Client Industries Table
CREATE TABLE IF NOT EXISTS client_industries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    slug VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Clients Table (Mini CRM)
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(255) NOT NULL,
    logo_url TEXT,
    industry_id UUID REFERENCES client_industries(id) ON DELETE SET NULL,
    website VARCHAR(255),
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Client Testimonials Table
CREATE TABLE IF NOT EXISTS client_testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) DEFAULT 5,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- (Opsional) Tambahkan client_id pada portfolio_projects agar bisa menghitung "Project Count" 
-- sesuai dengan spesifikasi "Otomatis dari relasi project".
-- ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS client_id UUID REFERENCES clients(id) ON DELETE SET NULL;

-- Insert default industries
INSERT INTO client_industries (name, slug) VALUES 
('Technology', 'technology'),
('F&B', 'f-b'),
('Education', 'education'),
('Retail', 'retail'),
('Finance', 'finance')
ON CONFLICT DO NOTHING;
