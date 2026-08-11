-- ═══════════════════════════════════════════════════════
-- SQL MIGRATION FOR MULTI-SERVICE PACKAGES (Pricing)
-- ═══════════════════════════════════════════════════════

-- 1. Add service_ids JSONB column to service_packages table if not exists
ALTER TABLE public.service_packages 
ADD COLUMN IF NOT EXISTS service_ids JSONB DEFAULT '[]'::jsonb;

-- 2. Ensure service_id FK is nullable to allow packages without single mandatory service
ALTER TABLE public.service_packages 
ALTER COLUMN service_id DROP NOT NULL;
