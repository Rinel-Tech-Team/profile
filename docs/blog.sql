-- ==========================================
-- RINEL TECH BLOG SYSTEM SCHEMA
-- ==========================================

-- 1. Blog Categories Table
CREATE TABLE IF NOT EXISTS blog_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Blog Tags Table
CREATE TABLE IF NOT EXISTS blog_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Blog Posts Table
CREATE TABLE IF NOT EXISTS blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    excerpt TEXT,
    content TEXT,
    featured_image_url TEXT,
    author_name VARCHAR(255) DEFAULT 'Rinel Tech Team',
    publish_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled')),
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_og_image TEXT,
    seo_canonical TEXT,
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Blog Post Tags Junction Table
CREATE TABLE IF NOT EXISTS blog_post_tags (
    post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES blog_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
);

-- 5. Blog Post Categories Junction Table
CREATE TABLE IF NOT EXISTS blog_post_categories (
    post_id UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
    category_id UUID REFERENCES blog_categories(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, category_id)
);

-- (Opsional) Jika sebelumnya sudah run table blog_posts dan ada category_id, drop column tersebut
ALTER TABLE blog_posts DROP COLUMN IF EXISTS category_id;
ALTER TABLE blog_posts DROP COLUMN IF EXISTS reading_time;

-- Default Initial Categories (Sesuai dengan brand Jasa IT)
INSERT INTO blog_categories (name, slug) VALUES 
('Web Development', 'web-development'),
('Mobile Development', 'mobile-development'),
('Backend Engineering', 'backend-engineering'),
('UI/UX', 'ui-ux'),
('Cloud & DevOps', 'cloud-devops'),
('Case Study', 'case-study'),
('Company Updates', 'company-updates')
ON CONFLICT (slug) DO NOTHING;
