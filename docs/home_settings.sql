-- Database Schema for Home Page Settings

CREATE TABLE public.home_settings (
    id TEXT PRIMARY KEY, -- Will only contain 'draft' and 'published'
    hero JSONB NOT NULL DEFAULT '{}'::jsonb,
    about JSONB NOT NULL DEFAULT '{}'::jsonb,
    services JSONB NOT NULL DEFAULT '{}'::jsonb,
    portfolio JSONB NOT NULL DEFAULT '{}'::jsonb,
    testimonials JSONB NOT NULL DEFAULT '{}'::jsonb,
    contact JSONB NOT NULL DEFAULT '{}'::jsonb,
    section_order JSONB NOT NULL DEFAULT '["hero", "blog", "services", "portfolio", "testimonials", "contact"]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- Allow public read access to 'published' settings
CREATE POLICY "Public can view published home settings" ON public.home_settings
    FOR SELECT USING (id = 'published');

-- Allow authenticated users (admin) full access
CREATE POLICY "Admin full access home settings" ON public.home_settings
    FOR ALL USING (auth.role() = 'authenticated');

-- Insert default row for 'draft' and 'published'
INSERT INTO public.home_settings (id, hero, about, services, portfolio, testimonials, contact)
VALUES 
('draft', 
 '{"headline": "Empowering Your Digital Vision", "subheadline": "We build robust, scalable solutions.", "cta_text": "Consult Now", "cta_link": "#contact", "background_url": "", "status": "visible"}',
 '{"description": "Rinel Tech is a forward-thinking software agency.", "vision": "To be the leading digital transformer.", "mission": "Deliver high quality code.", "project_count": 50, "client_count": 20, "experience_years": 5, "image_url": "", "status": "visible"}',
 '{"section_title": "Our Services", "section_description": "What we do best.", "service_ids": [], "status": "visible"}',
 '{"section_title": "Featured Work", "section_description": "Some of our best projects.", "project_ids": [], "max_items": 3, "status": "visible"}',
 '{"section_title": "Testimonials", "section_description": "What they say about us.", "status": "visible"}',
 '{"section_title": "Get in Touch", "whatsapp_number": "628123456789", "email": "hello@rineltech.com", "facebook_url": "", "instagram_url": "", "linkedin_url": "", "status": "visible"}'),
('published', 
 '{"headline": "Empowering Your Digital Vision", "subheadline": "We build robust, scalable solutions.", "cta_text": "Consult Now", "cta_link": "#contact", "background_url": "", "status": "visible"}',
 '{"description": "Rinel Tech is a forward-thinking software agency.", "vision": "To be the leading digital transformer.", "mission": "Deliver high quality code.", "project_count": 50, "client_count": 20, "experience_years": 5, "image_url": "", "status": "visible"}',
 '{"section_title": "Our Services", "section_description": "What we do best.", "service_ids": [], "status": "visible"}',
 '{"section_title": "Featured Work", "section_description": "Some of our best projects.", "project_ids": [], "max_items": 3, "status": "visible"}',
 '{"section_title": "Testimonials", "section_description": "What they say about us.", "status": "visible"}',
 '{"section_title": "Get in Touch", "whatsapp_number": "628123456789", "email": "hello@rineltech.com", "facebook_url": "", "instagram_url": "", "linkedin_url": "", "status": "visible"}')
ON CONFLICT (id) DO NOTHING;
