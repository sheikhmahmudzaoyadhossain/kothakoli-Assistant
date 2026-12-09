import { createClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseUrl =
  rawUrl && rawUrl.startsWith("http")
    ? rawUrl
    : "https://kponocquftaoxpyvtkdn.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtwb25vY3F1ZnRhb3hweXZ0a2RuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MDIzODIsImV4cCI6MjExMjM3ODM4Mn0.-xoTAJ4RRRc80C82f2PL7FEeVWKyQZlHhT5Ecduvzak";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ChecklistItem {
  id: string;
  text_en: string;
  text_bn: string;
  done: boolean;
}

export interface SetupStep {
  id: string;
  step_number: number;
  title_en: string;
  title_bn: string;
  description_en: string;
  description_bn: string;
  checklist_items: ChecklistItem[];
  is_completed: boolean;
  user_notes: string;
  updated_at?: string;
}

export interface SavedAdCopy {
  id: string;
  artwork_name: string;
  dimensions_material: string;
  price_offer: string;
  objective: "landing_page" | "messenger_whatsapp";
  language: string;
  primary_text_en: string;
  primary_text_bn: string;
  headline_en: string;
  headline_bn: string;
  cta_recommendation: string;
  reels_direction: string;
  created_at?: string;
}

export interface LandingPage {
  id: string;
  name: string;
  path: string;
  full_url: string;
  pixel_pageview: boolean;
  pixel_viewcontent: boolean;
  pixel_addtocart: boolean;
  pixel_initiatecheckout: boolean;
  pixel_purchase: boolean;
  utm_campaign: string;
  utm_content: string;
  generated_utm_url: string;
  notes: string;
  created_at?: string;
}

export interface AppSetting {
  id?: string;
  setting_key: string;
  setting_value: string;
  updated_at?: string;
}
