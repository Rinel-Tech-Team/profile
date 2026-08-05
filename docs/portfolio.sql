-- ═══════════════════════════════════════════════════════
-- Portfolio Schema
-- ═══════════════════════════════════════════════════════

-- 1. Tabel Categories
CREATE TABLE IF NOT EXISTS portfolio_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_categories_slug ON portfolio_categories(slug);

-- 2. Tabel Technologies
CREATE TABLE IF NOT EXISTS portfolio_technologies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  slug VARCHAR(255) NOT NULL UNIQUE,
  icon_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_technologies_slug ON portfolio_technologies(slug);

-- 3. Tabel Projects (utama)
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  short_description TEXT,
  thumbnail_url TEXT,
  client_id UUID,
  category_id UUID REFERENCES portfolio_categories(id) ON DELETE SET NULL,
  project_duration VARCHAR(100),
  live_url TEXT,
  github_url TEXT,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  seo_title VARCHAR(255),
  seo_description TEXT,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_slug ON portfolio_projects(slug);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_status ON portfolio_projects(status);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_featured ON portfolio_projects(is_featured);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_category ON portfolio_projects(category_id);

-- 4. Tabel Project-Technologies (many-to-many)
CREATE TABLE IF NOT EXISTS portfolio_project_technologies (
  project_id UUID REFERENCES portfolio_projects(id) ON DELETE CASCADE,
  technology_id UUID REFERENCES portfolio_technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, technology_id)
);

-- 5. Tabel Gallery Images
CREATE TABLE IF NOT EXISTS portfolio_gallery_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES portfolio_projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption VARCHAR(255),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_gallery_project ON portfolio_gallery_images(project_id);


-- Hapus kolom client_id dan client_name dari tabel portfolio_projects
ALTER TABLE portfolio_projects 
DROP COLUMN IF EXISTS client_id,
DROP COLUMN IF EXISTS client_name;


-- 1. Hapus kolom category_id yang lama (karena kita akan pakai tabel relasi)
ALTER TABLE portfolio_projects 
DROP COLUMN IF EXISTS category_id;

-- 2. Tambahkan kolom features (tipe data JSONB Array)
ALTER TABLE portfolio_projects
ADD COLUMN IF NOT EXISTS features JSONB DEFAULT '[]'::jsonb;

-- 3. Buat tabel relasi Many-to-Many untuk Categories
CREATE TABLE IF NOT EXISTS portfolio_project_categories (
  project_id UUID REFERENCES portfolio_projects(id) ON DELETE CASCADE,
  category_id UUID REFERENCES portfolio_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, category_id)
);

ALTER TABLE portfolio_projects
ADD COLUMN client_id UUID REFERENCES clients(id) ON DELETE SET NULL;




-- ═══════════════════════════════════════════════════════
-- Sample Data
-- ═══════════════════════════════════════════════════════

-- Sample Categories
INSERT INTO portfolio_categories (name, slug, description) VALUES
  ('Web App', 'web-app', 'Aplikasi berbasis web'),
  ('Mobile App', 'mobile-app', 'Aplikasi mobile (Android/iOS)'),
  ('UI/UX Design', 'ui-ux-design', 'Desain antarmuka dan pengalaman pengguna'),
  ('API Development', 'api-development', 'Pengembangan REST/GraphQL API'),
  ('E-Commerce', 'e-commerce', 'Platform belanja online')
ON CONFLICT (slug) DO NOTHING;

-- Sample Technologies
INSERT INTO portfolio_technologies (name, slug) VALUES
  ('Next.js', 'nextjs'),
  ('React', 'react'),
  ('Golang', 'golang'),
  ('Flutter', 'flutter'),
  ('PostgreSQL', 'postgresql'),
  ('TypeScript', 'typescript'),
  ('Tailwind CSS', 'tailwindcss'),
  ('Docker', 'docker'),
  ('Node.js', 'nodejs'),
  ('Supabase', 'supabase')
ON CONFLICT (slug) DO NOTHING;
