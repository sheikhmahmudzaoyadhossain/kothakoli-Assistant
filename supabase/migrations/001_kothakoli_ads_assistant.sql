-- Kothakoli Meta Ads Assistant - Database Schema & Seed Data
-- Uses gen_random_uuid() for UUID generation

-- 1. setup_steps: Module A - Meta Ads Launch Roadmap
CREATE TABLE IF NOT EXISTS public.setup_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  step_number int NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_bn text NOT NULL,
  description_en text NOT NULL,
  description_bn text NOT NULL,
  checklist_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_completed boolean NOT NULL DEFAULT false,
  user_notes text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. saved_ad_copies: Module B - Art & Canvas Ad Copy & Creative Studio
CREATE TABLE IF NOT EXISTS public.saved_ad_copies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_name text NOT NULL,
  dimensions_material text NOT NULL DEFAULT '',
  price_offer text NOT NULL DEFAULT '',
  objective text NOT NULL DEFAULT 'landing_page',
  language text NOT NULL DEFAULT 'both',
  primary_text_en text NOT NULL,
  primary_text_bn text NOT NULL,
  headline_en text NOT NULL,
  headline_bn text NOT NULL,
  cta_recommendation text NOT NULL,
  reels_direction text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. landing_pages: Module C - Landing Page, Pixel & UTM Campaign Planner
CREATE TABLE IF NOT EXISTS public.landing_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  path text NOT NULL UNIQUE,
  full_url text NOT NULL,
  pixel_pageview boolean NOT NULL DEFAULT true,
  pixel_viewcontent boolean NOT NULL DEFAULT false,
  pixel_addtocart boolean NOT NULL DEFAULT false,
  pixel_initiatecheckout boolean NOT NULL DEFAULT false,
  pixel_purchase boolean NOT NULL DEFAULT false,
  utm_campaign text NOT NULL DEFAULT '',
  utm_content text NOT NULL DEFAULT '',
  generated_utm_url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. app_settings: Gemini API key, exchange rate, Pixel ID, etc.
CREATE TABLE IF NOT EXISTS public.app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text NOT NULL UNIQUE,
  setting_value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.setup_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_ad_copies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Policies allowing full read/write access (idempotent recreation)
DROP POLICY IF EXISTS "Allow full access on setup_steps" ON public.setup_steps;
CREATE POLICY "Allow full access on setup_steps"
  ON public.setup_steps FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access on saved_ad_copies" ON public.saved_ad_copies;
CREATE POLICY "Allow full access on saved_ad_copies"
  ON public.saved_ad_copies FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access on landing_pages" ON public.landing_pages;
CREATE POLICY "Allow full access on landing_pages"
  ON public.landing_pages FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow full access on app_settings" ON public.app_settings;
CREATE POLICY "Allow full access on app_settings"
  ON public.app_settings FOR ALL
  USING (true)
  WITH CHECK (true);

-- Seed 5 Kothakoli Meta Ads Launch Phases
INSERT INTO public.setup_steps (step_number, title_en, title_bn, description_en, description_bn, checklist_items, is_completed, user_notes)
VALUES
  (
    1,
    'Dual-Currency Card & Profile Verification',
    'ডুয়াল-কারেন্সি কার্ড এবং প্রোফাইল ভেরিফিকেশন',
    'Prepare your Bangladesh dual-currency Visa/Mastercard with passport endorsement and secure your personal Facebook profile with 2FA and NID verification to prevent ad account restrictions.',
    'পাসপোর্ট এনডোর্সমেন্টসহ ডুয়াল-কারেন্সি ভিসা/মাস্টারকার্ড প্রস্তুত করুন এবং অ্যাড অ্যাকাউন্ট রেস্ট্রিকশন এড়াতে আপনার ব্যক্তিগত ফেসবুক প্রোফাইলে ২FA ও NID ভেরিফিকেশন সম্পন্ন করুন।',
    '[
      {"id": "1-1", "text_en": "Activate Dual-Currency Visa/Mastercard with USD E-commerce/Passport endorsement", "text_bn": "পাসপোর্ট/ই-কমার্স এনডোর্সমেন্টসহ ডুয়াল-কারেন্সি ভিসা বা মাস্টারকার্ড সক্রিয় করুন", "done": false},
      {"id": "1-2", "text_en": "Enable Two-Factor Authentication (2FA) via Authenticator App on Admin Facebook Profile", "text_bn": "অ্যাডমিন ফেসবুক প্রোফাইলে Authenticator অ্যাপের মাধ্যমে ২FA চালু করুন", "done": false},
      {"id": "1-3", "text_en": "Complete Identity Confirmation (NID / Passport) in Facebook Account Quality", "text_bn": "Facebook Account Quality-তে NID বা পাসপোর্ট দিয়ে আইডেন্টিটি ভেরিফিকেশন সম্পন্ন করুন", "done": false}
    ]'::jsonb,
    false,
    ''
  ),
  (
    2,
    'Optimize Kothakoli Facebook Page',
    'কথাকলি ফেসবুক পেজ অপ্টিমাইজেশন',
    'Transform https://www.facebook.com/KothakoliArtbd into a high-trust luxury gallery storefront before spending on ads.',
    'বিজ্ঞাপন চালানোর আগে https://www.facebook.com/KothakoliArtbd পেজটিকে একটি বিশ্বস্ত আর্ট গ্যালারি স্টোরফ্রন্ট হিসেবে সাজিয়ে নিন।',
    '[
      {"id": "2-1", "text_en": "Set Page Category to Art Gallery / Home Decor and link https://kothakoli.com.bd/", "text_bn": "পেজ ক্যাটাগরি Art Gallery / Home Decor সেট করুন এবং https://kothakoli.com.bd/ লিংক করুন", "done": false},
      {"id": "2-2", "text_en": "Upload high-resolution gallery wall cover mockup & clean Kothakoli logo", "text_bn": "উচ্চ-রেজুলেশনের গ্যালারি ওয়াল কভার মকআপ ও কথাকলি লোগো আপলোড করুন", "done": false},
      {"id": "2-3", "text_en": "Publish 8-10 organic posts: room-staging photos, brushstroke texture close-ups, and canvas size guide", "text_bn": "৮-১০টি অর্গানিক পোস্ট করুন: রুম-স্টেজিং ছবি, টেক্সচার ক্লোজ-আপ এবং ক্যানভাস সাইজ গাইড", "done": false}
    ]'::jsonb,
    false,
    ''
  ),
  (
    3,
    'Meta Business Portfolio & USD Ad Account',
    'মেটা বিজনেস পোর্টফোলিও ও USD অ্যাড অ্যাকাউন্ট',
    'Create a dedicated Meta Business Portfolio, configure a USD ad account with Asia/Dhaka timezone, and bind your endorsed card.',
    'একটি ডেডিকেটেড মেটা বিজনেস পোর্টফোলিও তৈরি করুন, Asia/Dhaka টাইমজোনে USD অ্যাড অ্যাকাউন্ট সেটআপ করুন এবং কার্ড যুক্ত করুন।',
    '[
      {"id": "3-1", "text_en": "Create Meta Business Portfolio for Kothakoli & assign 2nd trusted admin as backup", "text_bn": "কথাকলির জন্য মেটা বিজনেস পোর্টফোলিও তৈরি করুন এবং ব্যাকআপ হিসেবে ২য় অ্যাডমিন যোগ করুন", "done": false},
      {"id": "3-2", "text_en": "Create Ad Account with Currency = USD and Time Zone = (GMT+06:00) Asia/Dhaka", "text_bn": "কারেন্সি USD এবং টাইমজোন (GMT+06:00) Asia/Dhaka দিয়ে অ্যাড অ্যাকাউন্ট তৈরি করুন", "done": false},
      {"id": "3-3", "text_en": "Bind Dual-Currency Visa/Mastercard in Billing & Payments and verify small test hold", "text_bn": "Billing & Payments-এ ডুয়াল-কারেন্সি কার্ড যুক্ত করে ভেরিফিকেশন সম্পন্ন করুন", "done": false}
    ]'::jsonb,
    false,
    ''
  ),
  (
    4,
    'Domain Verification, Pixel & CAPI Setup',
    'ডোমেইন ভেরিফিকেশন, পিক্সেল এবং CAPI সেটআপ',
    'Verify kothakoli.com.bd in Business Settings and configure Meta Pixel + Conversions API (CAPI) for accurate tracking.',
    'Business Settings-এ kothakoli.com.bd ডোমেইন ভেরিফাই করুন এবং সঠিক ট্র্যাকিংয়ের জন্য মেটা পিক্সেল ও CAPI সেটআপ করুন।',
    '[
      {"id": "4-1", "text_en": "Verify kothakoli.com.bd via DNS TXT record or Meta-tag in Brand Safety > Domains", "text_bn": "Brand Safety > Domains-এ DNS TXT বা মেটা-ট্যাগ দিয়ে kothakoli.com.bd ভেরিফাই করুন", "done": false},
      {"id": "4-2", "text_en": "Install Meta Pixel + Conversions API (CAPI) on kothakoli.com.bd", "text_bn": "kothakoli.com.bd ওয়েবসাইটে মেটা পিক্সেল এবং Conversions API (CAPI) যুক্ত করুন", "done": false},
      {"id": "4-3", "text_en": "Test & confirm events: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase", "text_bn": "ইভেন্টগুলো টেস্ট করুন: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase", "done": false}
    ]'::jsonb,
    false,
    ''
  ),
  (
    5,
    'Campaign Launch & 72-Hour Learning Rules',
    'ক্যাম্পেইন লঞ্চ এবং ৭২ ঘণ্টার লার্নিং নিয়ম',
    'Launch Sales campaigns for website landing pages alongside Messaging/WhatsApp Carousel ads for custom canvas orders.',
    'ল্যান্ডিং পেজের জন্য Sales ক্যাম্পেইন এবং কাস্টম ক্যানভাস অর্ডারের জন্য Messaging/WhatsApp ক্যারোসেল বিজ্ঞাপন চালু করুন।',
    '[
      {"id": "5-1", "text_en": "Launch Campaign 1: Sales Objective (Purchase/InitiateCheckout) -> kothakoli.com.bd landing pages", "text_bn": "ক্যাম্পেইন ১: Sales Objective (Purchase/InitiateCheckout) -> kothakoli.com.bd ল্যান্ডিং পেজ", "done": false},
      {"id": "5-2", "text_en": "Launch Campaign 2: Engagement/Messages (Messenger & WhatsApp Carousel) for Custom Canvas Sizes", "text_bn": "ক্যাম্পেইন ২: কাস্টম ক্যানভাস সাইজের জন্য Messenger ও WhatsApp ক্যারোসেল বিজ্ঞাপন", "done": false},
      {"id": "5-3", "text_en": "Observe 72-Hour Learning Phase rule: DO NOT edit budget, targeting, or creative for 72 hours", "text_bn": "৭২ ঘণ্টার লার্নিং ফেজ নিয়ম: প্রথম ৭২ ঘণ্টা বাজেট, টার্গেটিং বা ক্রিয়েটিভ এডিট করবেন না", "done": false}
    ]'::jsonb,
    false,
    ''
  )
ON CONFLICT (step_number) DO NOTHING;

-- Seed sample Kothakoli landing pages
INSERT INTO public.landing_pages (name, path, full_url, pixel_pageview, pixel_viewcontent, pixel_addtocart, pixel_initiatecheckout, pixel_purchase, utm_campaign, utm_content, generated_utm_url, notes)
VALUES
  (
    'Islamic Calligraphy Collection',
    '/calligraphy',
    'https://kothakoli.com.bd/calligraphy',
    true, true, true, true, true,
    'kothakoli_calligraphy_sales',
    'reels_gold_frame',
    'https://kothakoli.com.bd/calligraphy?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_calligraphy_sales&utm_content=reels_gold_frame',
    'Primary landing page for Surah & Arabic Calligraphy canvas editions.'
  ),
  (
    '3-Piece Living Room Canvas',
    '/living-room-canvas',
    'https://kothakoli.com.bd/living-room-canvas',
    true, true, true, false, false,
    'kothakoli_livingroom_triptych',
    'carousel_room_staging',
    'https://kothakoli.com.bd/living-room-canvas?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_livingroom_triptych&utm_content=carousel_room_staging',
    'Triptych & oversized living room wall art sets; verify checkout & purchase events.'
  ),
  (
    'Abstract Painting Show',
    '/painting-show',
    'https://kothakoli.com.bd/painting-show',
    true, true, false, false, false,
    'kothakoli_painting_show_launch',
    'video_studio_closeup',
    'https://kothakoli.com.bd/painting-show?utm_source=facebook&utm_medium=paid_social&utm_campaign=kothakoli_painting_show_launch&utm_content=video_studio_closeup',
    'Curated painting exhibition showcase & limited edition hand-painted works.'
  )
ON CONFLICT (path) DO NOTHING;

-- Seed default app settings
INSERT INTO public.app_settings (setting_key, setting_value)
VALUES
  ('gemini_api_key', ''),
  ('bdt_exchange_rate', '122'),
  ('meta_pixel_id', ''),
  ('ad_account_id', '')
ON CONFLICT (setting_key) DO NOTHING;
