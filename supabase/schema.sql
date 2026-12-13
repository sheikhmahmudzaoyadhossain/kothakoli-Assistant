-- Kothakoli-Assistant Idempotent PostgreSQL Schema for Supabase
-- Run safely multiple times without dropping existing data.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. system_settings
CREATE TABLE IF NOT EXISTS public.system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  is_secret boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. synced_products
CREATE TABLE IF NOT EXISTS public.synced_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id text UNIQUE,
  title text NOT NULL,
  slug text NOT NULL,
  category text NOT NULL DEFAULT 'Wall Frames',
  price numeric(12, 2) NOT NULL DEFAULT 0,
  sale_price numeric(12, 2),
  stock_status text NOT NULL DEFAULT 'in_stock',
  description text NOT NULL DEFAULT '',
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  audit_status text NOT NULL DEFAULT 'pending',
  audit_issues jsonb NOT NULL DEFAULT '[]'::jsonb,
  suggested_fix jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_synced_at timestamptz NOT NULL DEFAULT now()
);

-- 3. landing_pages
CREATE TABLE IF NOT EXISTS public.landing_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  theme_style text NOT NULL DEFAULT 'modern-emerald',
  product_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  blocks_html text NOT NULL DEFAULT '',
  checkout_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. social_posts
CREATE TABLE IF NOT EXISTS public.social_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.synced_products(id) ON DELETE SET NULL,
  caption text NOT NULL DEFAULT '',
  first_comment text NOT NULL DEFAULT '',
  media_url text NOT NULL DEFAULT '',
  scheduled_at timestamptz,
  published_at timestamptz,
  fb_post_id text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft'
);

-- 5. automation_tasks
CREATE TABLE IF NOT EXISTS public.automation_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_type text NOT NULL,
  target_system text NOT NULL CHECK (target_system IN ('website_admin', 'meta_suite', 'meta_api', 'pixel_audit')),
  execution_mode text NOT NULL DEFAULT 'browser' CHECK (execution_mode IN ('api', 'browser')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- 6. activity_logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level text NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'success', 'warning', 'error')),
  module text NOT NULL DEFAULT 'system',
  message text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast dashboard & worker polling
CREATE INDEX IF NOT EXISTS idx_synced_products_category ON public.synced_products(category);
CREATE INDEX IF NOT EXISTS idx_synced_products_audit ON public.synced_products(audit_status);
CREATE INDEX IF NOT EXISTS idx_automation_tasks_status ON public.automation_tasks(status, created_at);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);

-- Seed default system_settings
INSERT INTO public.system_settings (key, value, category, is_secret) VALUES
  ('global_mode', 'manual', 'automation', false),
  ('module_website_sync_mode', 'manual', 'automation', false),
  ('module_landing_studio_mode', 'manual', 'automation', false),
  ('module_meta_suite_mode', 'manual', 'automation', false),
  ('module_pixel_ads_mode', 'manual', 'automation', false),
  ('kothakoli_site_url', 'https://kothakoli.com.bd', 'website', false),
  ('kothakoli_admin_url', 'https://kothakoli.com.bd/admin', 'website', false),
  ('kothakoli_admin_email', '', 'website', false),
  ('kothakoli_admin_password', '', 'website', true),
  ('meta_page_name', 'KothakoliArtbd', 'meta', false),
  ('meta_page_id', '', 'meta', false),
  ('meta_access_token', '', 'meta', true),
  ('meta_pixel_id', '', 'meta', false),
  ('meta_ad_account_id', '', 'meta', false),
  ('gemini_api_key', '', 'ai', true),
  ('cdp_endpoint', 'http://localhost:9222', 'worker', false)
ON CONFLICT (key) DO NOTHING;

-- Seed initial Kothakoli factory catalog samples if empty (for immediate UI readiness)
INSERT INTO public.synced_products (external_id, title, slug, category, price, sale_price, stock_status, description, seo_title, seo_description, image_url, audit_status, audit_issues, suggested_fix)
SELECT * FROM (VALUES
  (
    'KK-WF-101',
    'Ayatul Kursi Luxury 3-Piece Wall Frame Set',
    'ayatul-kursi-luxury-3-piece-wall-frame',
    'Wall Frames',
    1850.00,
    1490.00,
    'in_stock',
    'Premium in-house manufactured Islamic calligraphy 3-piece wall frame set with shatterproof acrylic glass and matte black MDF frame.',
    'Ayatul Kursi 3-Piece Wall Frame | Kothakoli Bangladesh',
    'Order factory-direct Ayatul Kursi 3-piece luxury wall frames from Kothakoli. Cash on delivery across Bangladesh.',
    'https://kothakoli.com.bd/images/ayatul-kursi-frame.jpg',
    'healthy',
    '[]'::jsonb,
    '{}'::jsonb
  ),
  (
    'KK-WC-201',
    'Minimalist Geometric Silent Wall Clock (16 inch)',
    'minimalist-geometric-silent-wall-clock-16',
    'Wall Clocks',
    1450.00,
    1190.00,
    'in_stock',
    'Short desc',
    '',
    '',
    'https://kothakoli.com.bd/images/geometric-wall-clock.jpg',
    'warning',
    '["Description under 40 characters", "Missing SEO title", "Missing SEO meta description"]'::jsonb,
    '{"description": "আপনার বসার ঘর বা অফিসের সৌন্দর্য বাড়াতে কথাঁকলির নিজস্ব কারখানায় তৈরি ১৬ ইঞ্চি সাইলেন্ট সুইপ ওয়াল ক্লক। কোনো টিকটিক শব্দ নেই, প্রিমিয়াম অ্যাক্রিলিক ও উড ফিনিশ।", "seo_title": "Minimalist Silent Wall Clock 16 Inch | Kothakoli", "seo_description": "Buy silent sweep minimalist geometric wall clock direct from Kothakoli factory. Fast home delivery across Bangladesh."}'::jsonb
  ),
  (
    'KK-BN-301',
    'Custom PVC Event & Shopfront Vinyl Banner (Per Sq Ft)',
    'custom-pvc-event-shopfront-vinyl-banner',
    'Banners',
    45.00,
    38.00,
    'in_stock',
    'High-resolution eco-solvent printed PVC vinyl banner for corporate events, shopfronts, and exhibitions.',
    'Custom PVC Vinyl Banner Printing | Kothakoli',
    '',
    'https://kothakoli.com.bd/images/pvc-banner.jpg',
    'warning',
    '["Missing SEO meta description"]'::jsonb,
    '{"seo_description": "High-resolution custom PVC vinyl banner printing at factory price from Kothakoli. Ideal for events, retail shops, and corporate branding."}'::jsonb
  ),
  (
    'KK-FS-401',
    'Corporate & Campaign Hanging Festoon (2x5 ft)',
    'corporate-campaign-hanging-festoon-2x5',
    'Festoons',
    320.00,
    275.00,
    'in_stock',
    'Weatherproof 2x5 feet hanging festoon with top and bottom PVC pipes and hanging cord, ready for outdoor display.',
    '2x5 ft Hanging Festoon Printing | Kothakoli',
    'Order durable 2x5 ft outdoor hanging festoons with PVC pipe finish from Kothakoli Bangladesh.',
    'https://kothakoli.com.bd/images/hanging-festoon.jpg',
    'healthy',
    '[]'::jsonb,
    '{}'::jsonb
  )
) AS v(external_id, title, slug, category, price, sale_price, stock_status, description, seo_title, seo_description, image_url, audit_status, audit_issues, suggested_fix)
WHERE NOT EXISTS (SELECT 1 FROM public.synced_products LIMIT 1);

-- Seed initial activity log
INSERT INTO public.activity_logs (level, module, message, metadata)
SELECT 'success', 'system', 'Kothakoli-Assistant schema initialized and seeded.', '{"version": "1.0.0"}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.activity_logs LIMIT 1);
