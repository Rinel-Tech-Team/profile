-- ═══════════════════════════════════════════════════════
-- SQL MIGRATION FOR LANDING PAGE, PACKAGES & TESTIMONIALS
-- ═══════════════════════════════════════════════════════

-- 1. Add is_public column to service_packages if not exists
ALTER TABLE public.service_packages 
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT true;

-- 2. Add author_name, author_position, avatar_url columns to client_testimonials if not exists
ALTER TABLE public.client_testimonials 
ADD COLUMN IF NOT EXISTS author_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS author_position VARCHAR(255),
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 3. Update home_settings default values for draft and published to match the official landing page layout
UPDATE public.home_settings
SET 
  hero = '{
    "headline": "Solusi Teknologi Terintegrasi untuk Masa Depan Digital Anda",
    "subheadline": "Mendorong inovasi bisnis melalui pengembangan perangkat lunak, infrastruktur TI yang handal, dan transformasi digital menyeluruh dengan keahlian teknis terdepan.",
    "cta_text": "Hubungi Kami",
    "cta_link": "#contact",
    "background_url": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800",
    "status": "visible"
  }'::jsonb,
  about = '{
    "description": "Sebagai penyedia teknologi terkemuka, kami berkomitmen untuk memberikan solusi TI yang inovatif, andal, dan dapat diandalkan untuk berbagai sektor industri. Dengan pengalaman bertahun-tahun, tim ahli kami merancang arsitektur sistem yang mengoptimalkan efisiensi operasional dan mempercepat pertumbuhan bisnis klien kami di era digital.\n\nFokus kami terletak pada kualitas, keandalan, dan kemitraan jangka panjang. Kami tidak sekadar membangun perangkat lunak, kami membangun fondasi teknologi untuk kesuksesan masa depan Anda.",
    "vision": "Menjadi mitra transformasi digital terdepan di Indonesia.",
    "mission": "Memberikan solusi teknologi berkualitas tinggi dan bernilai tambah.",
    "project_count": 50,
    "client_count": 20,
    "experience_years": 5,
    "image_url": "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800",
    "status": "visible"
  }'::jsonb,
  services = '{
    "section_title": "Paket Solusi Teknologi",
    "section_description": "Pilihan paket layanan teknologi yang fleksibel dan dirancang untuk memenuhi skala kebutuhan bisnis Anda.",
    "service_ids": [],
    "status": "visible"
  }'::jsonb,
  portfolio = '{
    "section_title": "Portofolio Proyek Unggulan",
    "section_description": "Kumpulan solusi teknologi yang telah kami implementasikan untuk membantu transformasi operasional klien kami.",
    "project_ids": [],
    "max_items": 3,
    "status": "visible"
  }'::jsonb,
  testimonials = '{
    "section_title": "Apa Kata Klien Kami",
    "section_description": "Kepercayaan dan kepuasan klien adalah prioritas utama dari setiap karya yang kami bangun.",
    "status": "visible"
  }'::jsonb,
  contact = '{
    "section_title": "Mari Berkolaborasi",
    "whatsapp_number": "628135550123",
    "email": "contact@rineltech.com",
    "facebook_url": "",
    "instagram_url": "",
    "linkedin_url": "",
    "status": "visible"
  }'::jsonb
WHERE id IN ('draft', 'published');
